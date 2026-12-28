// Faux Stripe et fausse base D1, pour essayer sans compte et sans argent.
import { DatabaseSync } from 'node:sqlite';
import { createHmac } from 'node:crypto';
export function fausseBase() {
  const db = new DatabaseSync(':memory:');
  const st = (sql, a = []) => ({ bind: (...b) => st(sql, b), run: async () => { const r = db.prepare(sql).run(...a); return { success: true, meta: { changes: Number(r.changes) } }; }, first: async () => db.prepare(sql).get(...a) || null, all: async () => ({ results: db.prepare(sql).all(...a) }) });
  return { prepare: sql => st(sql) };
}
export function fauxStripe(secret, { live = false, page = 'https://checkout.stripe.com/c/pay/' } = {}) {
  const S = new Map(); let n = 0;
  const signe = (corps, t = Math.floor(Date.now() / 1000), k = secret) => `t=${t},v1=${createHmac('sha256', k).update(t + '.' + corps).digest('hex')}`;
  const rep = (o, status = 200) => new Response(JSON.stringify(o), { status });
  return {
    S, signe, panne: false,
    evenement(type, object) { const corps = JSON.stringify({ type, data: { object } }); return { corps, signature: signe(corps) }; },
    payer(id) { const s = S.get(id); s.payment_status = 'paid'; s.payment_intent = { id: 'pi_' + id, latest_charge: { refunded: false } }; return s; },
    async fetch(u, o = {}) {
      if (this.panne) return rep({ error: { type: 'api_error' } }, 500);
      const url = new URL(u), id = url.pathname.split('/')[4];
      if (o.method === 'POST') { const p = new URLSearchParams(o.body), i = `cs_${live ? 'live' : 'test'}_faux${String(++n).padStart(10, '0')}`; const s = { id: i, livemode: live, payment_status: 'unpaid', payment_intent: null, params: p, metadata: Object.fromEntries([...p].filter(([k]) => k.startsWith('metadata[')).map(([k, v]) => [k.slice(9, -1), v])), url: page + i }; S.set(i, s); return rep(s); }
      if (url.searchParams.get('payment_intent')) return rep({ data: [...S.values()].filter(s => s.payment_intent && s.payment_intent.id === url.searchParams.get('payment_intent')) });
      return S.has(id) ? rep(S.get(id)) : rep({ error: { code: 'resource_missing' } }, 404);
    },
  };
}
