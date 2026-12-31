// Styles communs (cartes, boutons, champs) des pages et des formulaires, en classes Tailwind.
// DA epuree (facon Apple / Fluent) : cartes blanches sans contour posees sur le fond gris
// (--surface), boutons en pilule, champs remplis de gris. Pensee mobile : boutons et champs de
// 48 px de haut sur mobile (zones tactiles), 44 px a partir de sm pour les boutons.

// Conteneur des pages larges des comptes (tableau de bord, portfolio) : centre, marges.
export const PAGE = 'mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-10'

// Carte blanche, sans contour ni ombre : le fond gris de la page suffit a la detacher.
export const CARD = 'rounded-3xl bg-white p-5 sm:p-6'

// Boutons en pilule : meme hauteur, police du texte (pas de majuscules), leger enfoncement au
// toucher. A completer par une couleur (PRIMARY, SECONDARY...). hover: ne s'applique qu'aux
// ecrans a souris (Tailwind 4) ; disabled: passe apres hover: et l'emporte.
export const BUTTON =
  'inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full px-6 text-[15px] font-medium whitespace-nowrap transition active:scale-[0.98] disabled:cursor-not-allowed disabled:active:scale-100 sm:h-11'
// Principal : bleu plein.
export const PRIMARY =
  'bg-(--brand-blue) text-white hover:bg-(--brand-blue-hover) disabled:bg-zinc-200 disabled:text-zinc-400'
// Secondaire : pilule teintee (fond bleu tres pale, texte bleu), sans contour.
export const SECONDARY =
  'bg-(--brand-blue)/10 text-(--brand-blue) hover:bg-(--brand-blue)/15 disabled:bg-zinc-100 disabled:text-zinc-400'
// Sur fond bleu nuit (valeur totale, apercu 3D, accueil) : principal blanc, secondaire blanc
// translucide.
export const PRIMARY_ON_DARK = 'bg-white text-(--brand-navy-dark) hover:bg-white/90'
export const SECONDARY_ON_DARK = 'bg-white/15 text-white hover:bg-white/25'
// Gros bouton des pages vitrines (accueil, Commencer). A completer par sa couleur.
export const HERO_BUTTON =
  'inline-flex h-12 items-center justify-center rounded-full px-7 text-base font-medium transition active:scale-[0.98]'
// Lien simple (action secondaire dans une carte), suivi de ChevronRightIcon.
export const TEXT_LINK =
  'inline-flex items-center gap-0.5 font-medium text-(--brand-blue) underline-offset-4 hover:underline'

// Champ de saisie rempli de gris, sans contour, et son libelle. 16 px (text-base) : en dessous,
// Safari sur iPhone zoome sur le champ quand on le touche.
export const INPUT =
  'h-12 w-full rounded-xl bg-(--surface) px-4 text-base text-(--brand-navy-dark) outline-none transition placeholder:text-zinc-400 focus:bg-white focus:ring-2 focus:ring-(--brand-blue)'
export const LABEL = 'text-sm font-medium text-zinc-700'
