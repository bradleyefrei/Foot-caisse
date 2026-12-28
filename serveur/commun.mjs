// Outils partagés : réponses, base de données, codes joueurs, calendrier des semaines et des saisons.
export const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });
const TABLES = [
  'CREATE TABLE IF NOT EXISTS joueurs(id TEXT PRIMARY KEY, code TEXT UNIQUE NOT NULL, pseudo TEXT NOT NULL)',
  'CREATE TABLE IF NOT EXISTS achats(session TEXT PRIMARY KEY, joueur TEXT NOT NULL, pack TEXT NOT NULL, paiement TEXT, reel INTEGER NOT NULL, rembourse INTEGER NOT NULL DEFAULT 0, litige INTEGER NOT NULL DEFAULT 0, cree TEXT NOT NULL)',
  'CREATE INDEX IF NOT EXISTS achats_joueur ON achats(joueur)', 'CREATE INDEX IF NOT EXISTS achats_paiement ON achats(paiement)',
  'CREATE TABLE IF NOT EXISTS sauvegardes(joueur TEXT PRIMARY KEY, donnees TEXT NOT NULL, version INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS parties(joueur TEXT PRIMARY KEY, id TEXT NOT NULL, semaine INTEGER NOT NULL, debut INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS scores(joueur TEXT NOT NULL, semaine INTEGER NOT NULL, saison INTEGER NOT NULL, score INTEGER NOT NULL, PRIMARY KEY(joueur, semaine))',
  'CREATE INDEX IF NOT EXISTS scores_semaine ON scores(semaine, score DESC)', 'CREATE INDEX IF NOT EXISTS scores_saison ON scores(saison, joueur, score)',
];
const pret = new WeakSet();
export async function base(env) { if (!pret.has(env.DB)) { for (const t of TABLES) await env.DB.prepare(t).run(); pret.add(env.DB); } return env.DB; }

const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';   // 32 signes, sans 0 O 1 I
export const hasard = n => [...crypto.getRandomValues(new Uint8Array(n))].map(x => ABC[x & 31]).join('');
export const joli = c => c.match(/.{4}/g).join('-');
// Pseudos tirés au sort : aucun texte libre, donc rien à modérer et aucune donnée personnelle affichée.
const A = ['Turbo', 'Super', 'Mega', 'Nitro', 'Cosmo', 'Rapido', 'Zigzag', 'Flash', 'Ninja', 'Pixel', 'Retro', 'Astro', 'Tornado', 'Magic', 'Atomic', 'Disco'], N = ['Renard', 'Panda', 'Tigre', 'Koala', 'Lynx', 'Dragon', 'Requin', 'Faucon', 'Hibou', 'Loup', 'Puma', 'Gecko', 'Bison', 'Castor', 'Cobra', 'Morse'];
export const pseudo = () => { const r = crypto.getRandomValues(new Uint8Array(3)); return A[r[0] & 15] + ' ' + N[r[1] & 15] + ' ' + (10 + r[2] % 90); };
export async function creerJoueur(env, id = 'j_' + hasard(20)) {
  const db = await base(env); await db.prepare('INSERT OR IGNORE INTO joueurs(id, code, pseudo) VALUES(?,?,?)').bind(id, hasard(16), pseudo()).run();
  return db.prepare('SELECT id, code, pseudo FROM joueurs WHERE id=?').bind(id).first();
}
export async function joueurDe(env, code) { const c = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); return c.length === 16 ? (await base(env)).prepare('SELECT id, code, pseudo FROM joueurs WHERE code=?').bind(c).first() : null; }

// Semaines : du lundi au lundi, heure UTC. Saisons : trimestres de l'année, selon le lundi de la semaine.
export const semaineDe = t => Math.floor((t / 864e5 - 4) / 7);
export const saisonDe = s => { const d = new Date((s * 7 + 4) * 864e5); return d.getUTCFullYear() * 4 + Math.floor(d.getUTCMonth() / 3); };

// Frein aux abus, en mémoire : suffisant contre les boucles, sans rien enregistrer.
const vus = new Map();
export function frein(req, nom, max, maintenant = Date.now()) {
  const k = nom + (req.headers.get('cf-connecting-ip') || ''), m = Math.floor(maintenant / 60000); if (vus.size > 5000 || m !== vus.m) { vus.clear(); vus.m = m; }
  const v = vus.get(k); if (!v || v.m !== m) { vus.set(k, { m, n: 1 }); return false; } return ++v.n > max;
}
