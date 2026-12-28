// ===== À REMPLIR PAR LE VENDEUR (ces informations sont publiques : la loi impose de les afficher) =====
// N'écris JAMAIS ici une clé Stripe ou un mot de passe.
export const VENDEUR = {
  ventes: false,        // true pour ouvrir les vraies ventes, une fois tout le reste rempli et testé
  nom: '',              // nom et prénom, ou nom de l'entreprise
  statut: '',           // ex. « Entrepreneur individuel » ou « SASU au capital de … € »
  adresse: '',          // adresse professionnelle
  siret: '',            // numéro SIRET
  tva: '',              // ex. « TVA non applicable, art. 293 B du CGI », ou ton numéro de TVA
  email: '',            // adresse de contact des joueurs
  telephone: '',        // téléphone de contact
  mediateur: '',        // nom et site du médiateur de la consommation choisi
};
// Prix PROPOSÉS, en centimes d'euro. À toi de les confirmer ou de les changer.
export const PACKS = {
  inferno: { prix: 299, fr: 'Pack Inferno', en: 'Inferno pack' },
  cosmos: { prix: 299, fr: 'Pack Cosmos', en: 'Cosmos pack' },
  royal: { prix: 499, fr: 'Pack Royal', en: 'Royal pack' },
  carrosserie: { prix: 299, fr: 'Pack Carrosserie', en: 'Bodywork pack' },
  performance: { prix: 399, fr: 'Pack Performance', en: 'Performance pack' },
};
