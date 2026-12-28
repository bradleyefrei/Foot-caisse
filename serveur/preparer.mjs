// Prépare le dossier « site » envoyé à Cloudflare : le jeu, le moteur 3D et le logo. Rien n'est chargé depuis un autre site.
import { mkdirSync, copyFileSync, cpSync, readFileSync, writeFileSync } from 'node:fs';
const r = new URL('../', import.meta.url), CDN = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', h = readFileSync(new URL('Foot-Caisse.html', r), 'utf8');
if (h.split(CDN).length !== 2) throw Error('Adresse du moteur 3D introuvable dans le jeu');
mkdirSync(new URL('site/', r), { recursive: true });
writeFileSync(new URL('site/index.html', r), h.replace(CDN, 'three.min.js'));
copyFileSync(new URL('vendor/three.min.js', r), new URL('site/three.min.js', r));
writeFileSync(new URL('site/licences.txt', r), ['three', 'bungee'].map(n => readFileSync(new URL('vendor/' + n + '-LICENSE.txt', r), 'utf8')).join('\n\n----------\n\n'));
copyFileSync(new URL('logo.svg', r), new URL('site/logo.svg', r));
// Installation et jeu sans connexion : ici, le jeu est la page d'accueil et le moteur 3D est à côté.
const une = (s, a, b) => { if (s.split(a).length !== 2) throw Error('Introuvable ou en double : ' + a); return s.replace(a, () => b); }, lire = f => readFileSync(new URL(f, r), 'utf8');
writeFileSync(new URL('site/manifest.webmanifest', r), une(lire('manifest.webmanifest'), '"Foot-Caisse.html"', '"./"'));
writeFileSync(new URL('site/sw.js', r), une(une(lire('sw.js'), CDN, 'three.min.js'), "'index.html', 'Foot-Caisse.html', ", ''));
cpSync(new URL('icones/', r), new URL('site/icones/', r), { recursive: true });
copyFileSync(new URL('partage.jpg', r), new URL('site/partage.jpg', r));
console.log('Dossier site prêt.');
