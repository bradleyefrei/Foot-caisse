// Salons en ligne (Cloudflare Durable Object). Le serveur relaie les messages entre deux joueurs : aucun ne voit l'adresse IP de l'autre.
// Un objet nommé « file » associe les joueurs qui cherchent un match rapide ; les autres sont des salons de deux places.
import { hasard } from './commun.mjs';
const MESSAGE = /^\["(st|inp|reaction|tenue)",/;
export class Salon {
  constructor(ctx) { this.ctx = ctx; this.n = new Map(); }
  ouverts(sauf) { return this.ctx.getWebSockets().filter(w => w !== sauf && w.readyState === 1); }
  dire(w, ...m) { try { w.send(JSON.stringify(m)); } catch (e) { } }
  async fetch(req) {
    if (req.headers.get('upgrade') !== 'websocket') return new Response('websocket attendu', { status: 426 });
    const file = new URL(req.url).pathname.endsWith('/file'), la = this.ouverts(), [client, ws] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(ws);
    if (file) { ws.serializeAttachment({ file }); if (la.length) { const c = hasard(6); for (const w of [la[0], ws]) { this.dire(w, '_salon', c); w.close(1000, 'trouve'); } } }
    else if (la.length >= 2) ws.close(4009, 'plein');
    else { const hote = !la.some(w => (w.deserializeAttachment() || {}).hote); ws.serializeAttachment({ hote }); this.dire(ws, '_role', hote); for (const w of [...la, ws]) this.dire(w, '_pairs', la.length); }
    return new Response(null, { status: 101, webSocket: client });
  }
  webSocketMessage(ws, m) {
    if ((ws.deserializeAttachment() || {}).file) return;
    const s = Math.floor(Date.now() / 1000); let v = this.n.get(ws); if (!v || v.s !== s) this.n.set(ws, v = { s, n: 0 });
    if (typeof m !== 'string' || m.length > 3000 || !MESSAGE.test(m) || ++v.n > 60) { ws.close(4008, 'abus'); return this.parti(ws); }
    for (const w of this.ouverts(ws)) try { w.send(m); } catch (e) { }
  }
  // Un refusé (salon plein) n'a pas d'étiquette : son départ ne concerne personne.
  parti(ws) { this.n.delete(ws); const a = ws.deserializeAttachment(); if (!a || a.file) return; const l = this.ouverts(ws).filter(w => w.deserializeAttachment()); for (const w of l) this.dire(w, '_pairs', l.length - 1); }
  webSocketClose(ws) { try { ws.close(); } catch (e) { } this.parti(ws); }
  webSocketError(ws) { this.parti(ws); }
}
