// Styles communs (cadres, boutons, champs) des formulaires et des pages, en classes Tailwind.

// Cadre blanc d'un formulaire.
export const PANEL = 'rounded-2xl bg-white p-4 shadow-sm ring-1 ring-zinc-200 sm:p-6'

// Boutons : meme hauteur, meme arrondi, police du texte (pas de majuscules).
export const BUTTON =
  'inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold whitespace-nowrap transition disabled:cursor-not-allowed'
export const PRIMARY =
  'bg-(--brand-blue) text-white enabled:hover:bg-(--brand-navy) disabled:bg-zinc-100 disabled:text-zinc-400'
export const SECONDARY =
  'bg-white text-(--brand-navy) ring-1 ring-zinc-300 ring-inset enabled:hover:bg-zinc-50 disabled:text-zinc-400'
// Bouton secondaire sur fond bleu nuit (bloc de la valeur totale, apercu 3D). Survol sans
// enabled: : il sert aussi sur des liens.
export const SECONDARY_ON_DARK = 'text-white ring-1 ring-white/40 ring-inset hover:bg-white/10'
// Gros bouton des pages de presentation (accueil, Commencer), plus grand que ceux des
// formulaires. A completer par sa couleur (bleu de la marque ou SECONDARY_ON_DARK).
export const HERO_BUTTON =
  'inline-flex h-12 items-center justify-center rounded-xl px-6 font-semibold transition'

// Champ de saisie et son libelle.
export const INPUT =
  'h-11 w-full rounded-xl bg-white px-3 text-sm text-(--brand-navy) ring-1 ring-zinc-300 ring-inset outline-none placeholder:text-zinc-400 focus:ring-2 focus:ring-(--brand-blue)'
export const LABEL = 'text-sm font-medium text-zinc-700'
