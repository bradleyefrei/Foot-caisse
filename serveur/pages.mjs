// Pages légales, remplies avec vendeur.mjs. MODÈLES à faire relire avant d'ouvrir les ventes.
const e = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export function page(chemin, v) {
  const x = k => String(v[k] || '').trim() ? e(v[k]) : '<mark>[à compléter]</mark>';
  const P = {
    '/mentions': ['Mentions légales', `<p>Éditeur : ${x('nom')}, ${x('statut')}<br>Adresse : ${x('adresse')}<br>SIRET : ${x('siret')}<br>TVA : ${x('tva')}<br>Contact : ${x('email')}, ${x('telephone')}</p><p>Hébergeur : Cloudflare, Inc., 101 Townsend Street, San Francisco, CA 94107, États-Unis.</p>`],
    '/cgv': ['Conditions de vente', `<h2>Vendeur</h2><p>${x('nom')}, ${x('adresse')}, SIRET ${x('siret')}. Contact : ${x('email')}, ${x('telephone')}.</p>
<h2>Ce qui est vendu</h2><p>Des packs d'objets décoratifs pour le jeu Foot-Caisse (voitures, couleurs, effets, sons). Leur contenu exact est affiché dans la boutique avant l'achat. Ils ne donnent aucun avantage en match. Ils ne se revendent pas et ne s'échangent pas contre de l'argent. Aucun pack ne contient d'objet tiré au hasard.</p>
<h2>Prix et paiement</h2><p>Les prix sont en euros, toutes taxes comprises. ${x('tva')}. L'achat est unique, sans abonnement. Le paiement se fait sur la page sécurisée de Stripe.</p>
<h2>Acheteur</h2><p>L'acheteur doit être majeur. Un mineur doit demander à son parent ou à son représentant légal de faire l'achat.</p>
<h2>Livraison</h2><p>Le pack est ajouté au jeu dès que le paiement est confirmé. Un code d'achat s'affiche dans la boutique : il permet de retrouver ses packs sur un autre appareil et doit rester secret. En cas de problème, écris-nous avec le reçu du paiement.</p>
<h2>Droit de rétractation</h2><p>Un achat à distance peut normalement être annulé pendant 14 jours. Le pack étant un contenu numérique livré tout de suite, l'acheteur demande cette livraison immédiate et renonce expressément à ce droit avant de payer, en cochant la case prévue.</p>
<h2>Garantie et remboursement</h2><p>L'acheteur bénéficie de la garantie légale de conformité des contenus numériques. Si un pack ne fonctionne pas, écris à ${x('email')} : il sera réparé ou remboursé. Un pack remboursé est retiré du jeu.</p>
<h2>Litige</h2><p>Écris-nous d'abord. Si aucune solution n'est trouvée, l'acheteur peut saisir gratuitement le médiateur de la consommation : ${x('mediateur')}. Le droit français s'applique, sans retirer à l'acheteur la protection de la loi de son pays.</p>`],
    '/confidentialite': ['Confidentialité', `<p>Responsable : ${x('nom')}, ${x('email')}.</p>
<h2>Dans ton navigateur</h2><p>Tes réglages, tes pièces, ta progression et ton code sont enregistrés sur ton appareil. Le jeu n'utilise ni publicité ni mesure d'audience.</p>
<h2>Sauvegarde en ligne et classements</h2><p>Ils sont facultatifs. Si tu les actives, nous gardons un code secret et un pseudo tirés au hasard, ta progression dans le jeu et tes scores. Nous ne demandons ni nom, ni e-mail, ni âge. Seuls le pseudo et les scores sont visibles des autres joueurs. Tu peux tout effacer toi-même : Réglages, Sauvegarde, « Effacer mes données en ligne ».</p>
<h2>Matchs en ligne</h2><p>Notre serveur transmet les mouvements et les réactions en images entre les deux joueurs, sans les enregistrer. L'autre joueur ne voit ni ton nom, ni ton adresse IP. Il n'y a pas de discussion écrite.</p>
<h2>Abus</h2><p>Ton adresse IP sert à limiter les demandes trop nombreuses. Elle reste quelques minutes en mémoire et n'est pas écrite dans notre base de données.</p>
<h2>Achats</h2><p>Après un achat, nous gardons un code d'achat tiré au hasard, les packs achetés, la date et le numéro du paiement. Nous n'y gardons ni nom, ni e-mail, ni carte bancaire. Ces données servent à te rendre tes packs et sont gardées tant que le jeu existe ou jusqu'à ta demande d'effacement, sauf obligation comptable.</p>
<h2>Prestataires</h2><p>Stripe encaisse les paiements et reçoit les données nécessaires (e-mail, carte). Cloudflare héberge le jeu et reçoit donc ton adresse IP. Rien n'est chargé depuis un autre site.</p>
<h2>Tes droits</h2><p>Tu peux demander l'accès, la correction ou l'effacement de tes données à ${x('email')}, et saisir la CNIL (cnil.fr).</p>`],
  }[chemin];
  return P && `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${P[0]} – Foot-Caisse</title><style>body{max-width:72ch;margin:0 auto;padding:32px 20px 60px;background:#071527;color:#e6f0fb;font:16px/1.65 system-ui,sans-serif}h1{color:#ffb52e}h2{font-size:18px;color:#8fd3f2;margin:28px 0 4px}a{color:#7fe3ff}mark{background:#ffb52e}</style><p><a href="/">← Retour au jeu</a></p><h1>${P[0]}</h1>${P[1]}<p><a href="/mentions">Mentions légales</a> · <a href="/cgv">Conditions de vente</a> · <a href="/confidentialite">Confidentialité</a></p></html>`;
}
