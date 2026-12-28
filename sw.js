// Garde le jeu sur l'appareil pour y jouer sans connexion. Avec une connexion, la dernière version est toujours prise en premier.
// Seuls les fichiers de cette liste passent par ici : ni la boutique, ni la sauvegarde, ni le jeu en ligne.
const PREFIXE = 'foot-caisse-', CACHE = PREFIXE + '1';
const MOTEUR = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
const FICHIERS = ['./', 'index.html', 'Foot-Caisse.html', 'logo.svg', 'manifest.webmanifest', 'icones/icone-192.png', 'icones/icone-512.png', MOTEUR].map(f => new URL(f, self.registration.scope).href);

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: 'reload', mode: 'cors' })))).then(() => self.skipWaiting())));
// D'autres jeux peuvent partager la même adresse : on n'efface que nos anciennes versions.
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(n => n.startsWith(PREFIXE) && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); u.search = ''; u.hash = '';
  if (e.request.method !== 'GET' || !FICHIERS.includes(u.href)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE), garde = await cache.match(u.href);
    if (garde && u.href === new URL(MOTEUR, self.registration.scope).href) return garde;   // ce fichier ne change jamais
    const reseau = fetch(e.request).then(async r => { if (r.ok) await cache.put(u.href, r.clone()); return r; });
    if (!garde) return reseau;
    e.waitUntil(reseau.catch(() => {}));
    return Promise.race([reseau.then(r => r.ok ? r : garde), new Promise(f => setTimeout(f, 4000, garde))]).catch(() => garde);
  })());
});
