// Comptes par code (sans e-mail ni mot de passe), sauvegarde en ligne, défi de la semaine et classements.
import { json, base, joli, pseudo, hasard, creerJoueur, joueurDe, semaineDe, saisonDe, frein } from './commun.mjs';
const DUREE_MIN = 100e3, DUREE_MAX = 3600e3, SCORE_MAX = 4000;   // un défi dure 2 minutes de jeu
const cache = new Map();   // classements gardés une minute
async function tableaux(env, s, t) {
  const v = cache.get(env.DB); if (v && v.s === s && t - v.t < 60e3) return v;
  const db = await base(env), l = async (q, x) => (await db.prepare(q).bind(x).all()).results;
  const r = { s, t, semaine: await l('SELECT j.pseudo, x.score, x.joueur FROM scores x JOIN joueurs j ON j.id=x.joueur WHERE x.semaine=? ORDER BY x.score DESC LIMIT 50', s), saison: await l('SELECT j.pseudo, SUM(x.score) AS score, x.joueur FROM scores x JOIN joueurs j ON j.id=x.joueur WHERE x.saison=? GROUP BY x.joueur ORDER BY score DESC LIMIT 50', saisonDe(s)) };
  cache.clear(); cache.set(env.DB, r); return r;
}
export const ROUTES = {
  async compte(d, env, req) { if (frein(req, 'compte', 5)) return json({ erreur: 'trop' }, 429); const j = await creerJoueur(env); return json({ code: joli(j.code), pseudo: j.pseudo }); },
  async pseudo(d, env) { const j = await joueurDe(env, d.code); if (!j) return json({ erreur: 'code' }, 404); const p = pseudo(); await env.DB.prepare('UPDATE joueurs SET pseudo=? WHERE id=?').bind(p, j.id).run(); cache.delete(env.DB); return json({ pseudo: p }); },
  async charger(d, env) { const j = await joueurDe(env, d.code); if (!j) return json({ erreur: 'code' }, 404); const s = await env.DB.prepare('SELECT donnees, version FROM sauvegardes WHERE joueur=?').bind(j.id).first(); return json({ code: joli(j.code), pseudo: j.pseudo, donnees: s ? JSON.parse(s.donnees) : null, version: s ? s.version : 0 }); },
  // « version » est celle que l'appareil connaît : si un autre appareil a écrit entre-temps, on renvoie sa version à fusionner.
  async sauver(d, env) {
    const j = await joueurDe(env, d.code); if (!j) return json({ erreur: 'code' }, 404);
    if (!d.donnees || typeof d.donnees !== 'object' || Array.isArray(d.donnees) || !Number.isSafeInteger(d.version) || d.version < 0) return json({ erreur: 'donnees' }, 400);
    const x = JSON.stringify(d.donnees); if (x.length > 10000) return json({ erreur: 'taille' }, 413);
    await env.DB.prepare('INSERT OR IGNORE INTO sauvegardes(joueur, donnees, version) VALUES(?,?,0)').bind(j.id, '{}').run();
    const r = await env.DB.prepare('UPDATE sauvegardes SET donnees=?, version=version+1 WHERE joueur=? AND version=?').bind(x, j.id, d.version).run();
    if (r.meta.changes) return json({ version: d.version + 1 });
    const s = await env.DB.prepare('SELECT donnees, version FROM sauvegardes WHERE joueur=?').bind(j.id).first(); return json({ donnees: JSON.parse(s.donnees), version: s.version }, 409);
  },
  async effacer(d, env) { const j = await joueurDe(env, d.code); if (!j) return json({ erreur: 'code' }, 404); for (const t of ['sauvegardes', 'parties', 'scores']) await env.DB.prepare('DELETE FROM ' + t + ' WHERE joueur=?').bind(j.id).run(); if (!await env.DB.prepare('SELECT 1 AS x FROM achats WHERE joueur=?').bind(j.id).first()) await env.DB.prepare('DELETE FROM joueurs WHERE id=?').bind(j.id).run(); cache.delete(env.DB); return json({ efface: true }); },
  // Le score vient du navigateur : on exige une partie ouverte ici, d'une durée crédible, et un score possible. Ça gêne la triche, sans l'empêcher.
  async debut(d, env) { const j = await joueurDe(env, d.code); if (!j) return json({ erreur: 'code' }, 404); const id = hasard(16), t = Date.now(), s = semaineDe(t); await env.DB.prepare('INSERT INTO parties(joueur, id, semaine, debut) VALUES(?,?,?,?) ON CONFLICT(joueur) DO UPDATE SET id=excluded.id, semaine=excluded.semaine, debut=excluded.debut').bind(j.id, id, s, t).run(); return json({ partie: id, semaine: s }); },
  async fin(d, env) {
    const j = await joueurDe(env, d.code); if (!j) return json({ erreur: 'code' }, 404);
    const p = await env.DB.prepare('SELECT semaine, debut FROM parties WHERE joueur=? AND id=?').bind(j.id, String(d.partie || '')).first(); if (!p) return json({ erreur: 'partie' }, 400);
    await env.DB.prepare('DELETE FROM parties WHERE joueur=?').bind(j.id).run();
    const t = Date.now() - p.debut; if (t < DUREE_MIN || t > DUREE_MAX || !Number.isSafeInteger(d.score) || d.score < 0 || d.score > SCORE_MAX) return json({ erreur: 'score' }, 400);
    await env.DB.prepare('INSERT INTO scores(joueur, semaine, saison, score) VALUES(?,?,?,?) ON CONFLICT(joueur, semaine) DO UPDATE SET score=MAX(score, excluded.score)').bind(j.id, p.semaine, saisonDe(p.semaine), d.score).run(); cache.delete(env.DB);
    const m = await env.DB.prepare('SELECT score FROM scores WHERE joueur=? AND semaine=?').bind(j.id, p.semaine).first(), r = await env.DB.prepare('SELECT COUNT(*) AS n FROM scores WHERE semaine=? AND score>?').bind(p.semaine, m.score).first();
    return json({ meilleur: m.score, rang: r.n + 1 });
  },
  async classement(d, env) {
    const s = semaineDe(Date.now()), j = d.code ? await joueurDe(env, d.code) : null, t = await tableaux(env, s, Date.now()), f = l => l.map(x => ({ pseudo: x.pseudo, score: x.score, moi: !!j && x.joueur === j.id })); let moi = null;
    if (j) { const m = await env.DB.prepare('SELECT score FROM scores WHERE joueur=? AND semaine=?').bind(j.id, s).first(); if (m) moi = { score: m.score, rang: (await env.DB.prepare('SELECT COUNT(*) AS n FROM scores WHERE semaine=? AND score>?').bind(s, m.score).first()).n + 1 }; }
    return json({ numero: s, semaine: f(t.semaine), saison: f(t.saison), moi });
  },
};
