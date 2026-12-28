// Prépare le dossier « site » envoyé à Cloudflare : le jeu, le moteur 3D et le logo. Rien n'est chargé depuis un autre site.
import { mkdirSync, copyFileSync, readFileSync, writeFileSync } from 'node:fs';
const r = new URL('../', import.meta.url), CDN = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', h = readFileSync(new URL('Foot-Caisse.html', r), 'utf8');
if (h.split(CDN).length !== 2) throw Error('Adresse du moteur 3D introuvable dans le jeu');
mkdirSync(new URL('site/', r), { recursive: true });
writeFileSync(new URL('site/index.html', r), h.replace(CDN, 'three.min.js'));
copyFileSync(new URL('vendor/three.min.js', r), new URL('site/three.min.js', r));
writeFileSync(new URL('site/licences.txt', r), ['three', 'bungee'].map(n => readFileSync(new URL('vendor/' + n + '-LICENSE.txt', r), 'utf8')).join('\n\n----------\n\n'));
copyFileSync(new URL('logo.svg', r), new URL('site/logo.svg', r));
console.log('Dossier site prêt.');
