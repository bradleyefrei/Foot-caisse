// node serveur/essai.mjs : le jeu et la boutique en local, avec un faux paiement (aucun argent, aucun compte).
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import worker from './worker.mjs';
import { fausseBase, fauxStripe } from './faux.mjs';
const PORT = 8124, O = 'http://localhost:' + PORT, K = 'whsec_essai', st = fauxStripe(K, { page: O + '/faux-paiement/' }), env = { STRIPE_KEY: 'rk_test_essai', STRIPE_WEBHOOK: K, DB: fausseBase() };
globalThis.fetch = (u, o) => st.fetch(u, o);
createServer(async (q, r) => {
  try {
    const u = new URL(q.url, O), id = u.pathname.split('/')[2], b = []; for await (const c of q) b.push(c);
    if (u.pathname.startsWith('/faux-paiement/')) { const s = st.S.get(id); if (u.searchParams.has('ok')) { st.payer(id); r.writeHead(302, { location: s.params.get('success_url').replace('{CHECKOUT_SESSION_ID}', id) }); return r.end(); } r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); return r.end(`<h1>Faux paiement (essai)</h1><p>${s.params.get('line_items[0][price_data][product_data][name]')} : ${s.params.get('line_items[0][price_data][unit_amount]') / 100} €</p><a id=ok href="?ok">Payer pour de faux</a> · <a id=non href="${s.params.get('cancel_url')}">Annuler</a>`); }
    if (u.pathname === '/') { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }); return r.end(await readFile(new URL('../Foot-Caisse.html', import.meta.url))); }
    const x = await worker.fetch(new Request(O + q.url, { method: q.method, headers: q.headers, body: q.method === 'POST' ? Buffer.concat(b) : undefined }), env);
    r.writeHead(x.status, Object.fromEntries(x.headers)); r.end(await x.text());
  } catch (e) { r.writeHead(500); r.end(e.message); }
}).listen(PORT, '127.0.0.1', () => console.log('Essai : ' + O));
