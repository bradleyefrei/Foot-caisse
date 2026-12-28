// Serveur de Foot-Caisse (Cloudflare Workers) : vente des packs par Stripe, comptes, classements et salons en ligne.
// Le serveur ne voit jamais de carte bancaire et ne garde ni nom ni e-mail : seulement un code joueur, sa progression et ses packs.
// Secrets à créer dans Cloudflare : STRIPE_KEY (clé Stripe) et STRIPE_WEBHOOK (secret du webhook). Base D1 : DB.
import { VENDEUR, PACKS } from './vendeur.mjs';
import { page } from './pages.mjs';
import { json, base, hasard, joli, creerJoueur, joueurDe, frein } from './commun.mjs';
import { ROUTES } from './comptes.mjs';
export { Salon } from './salon.mjs';

const REQUIS = ['nom', 'statut', 'adresse', 'siret', 'tva', 'email', 'telephone', 'mediateur'];
export const mode = env => /^(sk|rk)_live_/.test(env.STRIPE_KEY || '') ? 'reel' : /^(sk|rk)_test_/.test(env.STRIPE_KEY || '') ? 'test' : null;
// Ventes réelles seulement si le vendeur a tout rempli ; le mode test, lui, n'encaisse rien.
export const ouvert = (env, v = VENDEUR) => !!(env.STRIPE_WEBHOOK && env.DB && (mode(env) === 'test' || mode(env) === 'reel' && v.ventes === true && REQUIS.every(k => String(v[k] || '').trim())));

async function stripe(env, chemin, corps) {
  const r = await fetch((env.STRIPE_API || 'https://api.stripe.com') + '/v1/' + chemin, {
    method: corps ? 'POST' : 'GET',
    headers: { authorization: 'Bearer ' + env.STRIPE_KEY, ...(corps ? { 'content-type': 'application/x-www-form-urlencoded' } : {}) },
    body: corps ? new URLSearchParams(corps).toString() : undefined,
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error('Stripe ' + r.status + ' ' + (d.error && (d.error.code || d.error.type) || '')); e.status = r.status; throw e; }
  return d;
}
const packsDe = async (env, joueur) => (await (await base(env)).prepare('SELECT DISTINCT pack FROM achats WHERE joueur=? AND reel=? AND rembourse=0 AND litige=0').bind(joueur, mode(env) === 'reel' ? 1 : 0).all()).results.map(r => r.pack);

// Recopie l'état d'un paiement depuis Stripe. Peut être appelée dix fois : le résultat est le même.
async function synchroniser(env, session) {
  const s = await stripe(env, 'checkout/sessions/' + encodeURIComponent(session) + '?expand[]=payment_intent.latest_charge');
  const m = s.metadata || {};
  if (m.jeu !== 'foot-caisse' || !Object.hasOwn(PACKS, m.pack) || !m.joueur) return null;
  if (s.payment_status !== 'paid') return { attente: true };
  const pi = s.payment_intent || {}, ch = pi.latest_charge || {}, db = await base(env);
  const j = await creerJoueur(env, m.joueur);
  await db.prepare('INSERT INTO achats(session, joueur, pack, paiement, reel, rembourse, cree) VALUES(?,?,?,?,?,?,?) ON CONFLICT(session) DO UPDATE SET rembourse=excluded.rembourse')
    .bind(s.id, m.joueur, m.pack, pi.id || null, s.livemode ? 1 : 0, ch.refunded ? 1 : 0, new Date().toISOString()).run();
  return { code: joli(j.code), pseudo: j.pseudo, pack: m.pack, packs: await packsDe(env, m.joueur) };
}

export async function signatureOk(corps, entete, secret, maintenant = Date.now() / 1000) {
  const p = String(entete || '').split(',').map(x => x.trim().split('=')), t = (p.find(x => x[0] === 't') || [])[1], v = p.filter(x => x[0] === 'v1').map(x => x[1]);
  if (!/^\d+$/.test(t || '') || Math.abs(maintenant - t) > 300) return false;
  const enc = new TextEncoder(), k = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
  for (const h of v) if (/^[0-9a-f]{64}$/.test(h) && await crypto.subtle.verify('HMAC', k, Uint8Array.from(h.match(/../g), x => parseInt(x, 16)), enc.encode(t + '.' + corps))) return true;
  return false;
}

async function webhook(req, env) {
  if (!env.STRIPE_WEBHOOK || !mode(env) || !env.DB) return json({ erreur: 'ferme' }, 503);
  const corps = await req.text();
  if (!await signatureOk(corps, req.headers.get('stripe-signature'), env.STRIPE_WEBHOOK)) return json({ erreur: 'signature' }, 400);
  const e = JSON.parse(corps), o = e.data.object;
  if (/^checkout\.session\.(completed|async_payment_succeeded)$/.test(e.type)) await synchroniser(env, o.id);
  else if (e.type === 'charge.refunded' || /^charge\.dispute\.(created|closed)$/.test(e.type)) {
    const pi = typeof o.payment_intent === 'string' ? o.payment_intent : o.payment_intent && o.payment_intent.id;
    if (pi) for (const s of (await stripe(env, 'checkout/sessions?payment_intent=' + encodeURIComponent(pi))).data) await synchroniser(env, s.id);
    // litige bancaire : le pack est retiré, et rendu si le litige est gagné ou classé sans suite
    if (pi && e.type !== 'charge.refunded') await (await base(env)).prepare('UPDATE achats SET litige=? WHERE paiement=?').bind(e.type === 'charge.dispute.closed' && /^(won|warning_closed)$/.test(o.status) ? 0 : 1, pi).run();
  }
  return json({ recu: true });
}

async function acheter(req, env, url) {
  if (!ouvert(env)) return json({ erreur: 'ferme' }, 503);
  const d = await req.json().catch(() => null);
  if (!d || typeof d.pack !== 'string' || !Object.hasOwn(PACKS, d.pack)) return json({ erreur: 'pack' }, 400);
  if (d.accord !== true || d.adulte !== true) return json({ erreur: 'accord' }, 400);
  const p = PACKS[d.pack], en = d.lang === 'en', nom = en ? p.en : p.fr;
  let joueur = 'j_' + hasard(20);
  if (d.code) { const j = await joueurDe(env, d.code); if (!j) return json({ erreur: 'code' }, 404); if ((await packsDe(env, j.id)).includes(d.pack)) return json({ erreur: 'deja' }, 409); joueur = j.id; }
  const s = await stripe(env, 'checkout/sessions', {
    mode: 'payment', locale: en ? 'en' : 'fr', 'payment_method_types[0]': 'card',
    'line_items[0][quantity]': '1', 'line_items[0][price_data][currency]': 'eur', 'line_items[0][price_data][unit_amount]': String(p.prix),
    'line_items[0][price_data][product_data][name]': 'Foot-Caisse : ' + nom,
    'metadata[jeu]': 'foot-caisse', 'metadata[pack]': d.pack, 'metadata[joueur]': joueur, 'metadata[accord]': new Date().toISOString(),
    'payment_intent_data[description]': en ? `Foot-Caisse, ${nom}. Delivered immediately at the buyer's request, who waived the right of withdrawal.` : `Foot-Caisse, ${nom}. Livré immédiatement à la demande de l'acheteur, qui a renoncé à son droit de rétractation.`,
    success_url: url.origin + '/?achat={CHECKOUT_SESSION_ID}', cancel_url: url.origin + '/?achat=annule',
  });
  return json({ url: s.url });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), r = req.method + ' ' + url.pathname;
    try {
      if (r === 'GET /api/catalogue') return json(ouvert(env) ? { enligne: !!env.DB, salons: !!env.SALON, ouvert: true, test: mode(env) === 'test', packs: Object.fromEntries(Object.entries(PACKS).map(([k, p]) => [k, p.prix])) } : { enligne: !!env.DB, salons: !!env.SALON, ouvert: false });
      if (r === 'POST /api/stripe') return await webhook(req, env);
      const salon = /^\/api\/salon\/(file|[A-Z2-9]{6})$/.exec(url.pathname);
      if (salon) {
        if (!env.SALON) return json({ erreur: 'ferme' }, 503);
        if (req.headers.get('origin') !== url.origin) return json({ erreur: 'origine' }, 403);
        if (frein(req, 'salon', 30)) return json({ erreur: 'trop' }, 429);
        return env.SALON.get(env.SALON.idFromName(salon[1])).fetch(req);
      }
      const compte = /^POST \/api\/(compte|pseudo|charger|sauver|effacer|debut|fin|classement)$/.exec(r);
      if (compte || /^POST \/api\/(acheter|valider|retrouver)$/.test(r)) {
        if (req.headers.get('origin') !== url.origin) return json({ erreur: 'origine' }, 403);
        if (frein(req, 'api', 90)) return json({ erreur: 'trop' }, 429);
        if (+(req.headers.get('content-length') || 0) > 14000) return json({ erreur: 'taille' }, 413);
        if (compte) { if (!env.DB) return json({ erreur: 'ferme' }, 503); await base(env); const d = await req.json().catch(() => null); return await ROUTES[compte[1]](d && typeof d === 'object' ? d : {}, env, req); }
        if (r.endsWith('acheter')) return await acheter(req, env, url);
        if (!mode(env) || !env.DB) return json({ erreur: 'ferme' }, 503);
        const d = await req.json().catch(() => ({})) || {};
        if (r.endsWith('valider')) {
          if (!/^cs_(test|live)_[A-Za-z0-9]{10,200}$/.test(d.session || '')) return json({ erreur: 'session' }, 400);
          const x = await synchroniser(env, d.session).catch(e => { if (e.status === 404) return null; throw e; });
          return x ? json(x, x.attente ? 202 : 200) : json({ erreur: 'session' }, 404);
        }
        const j = await joueurDe(env, d.code);
        return j ? json({ code: joli(j.code), pseudo: j.pseudo, packs: await packsDe(env, j.id) }) : json({ erreur: 'code' }, 404);
      }
      if (req.method === 'GET') { const h = page(url.pathname, VENDEUR); if (h) return new Response(h, { headers: { 'content-type': 'text/html; charset=utf-8', 'x-content-type-options': 'nosniff' } }); }
      return json({ erreur: 'introuvable' }, 404);
    } catch (e) { console.error(e.message); return json({ erreur: 'serveur' }, 500); }   // 500 : Stripe renverra l'événement plus tard
  },
};
