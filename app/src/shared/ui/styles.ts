// Styles communs des formulaires (scan, connexion, inscription), en classes Tailwind.

// Cadre blanc d'un formulaire.
export const PANEL = 'rounded-2xl bg-white p-4 shadow-sm ring-1 ring-zinc-200 sm:p-6'

// Boutons : meme hauteur, meme arrondi, police du texte (pas de majuscules).
export const BUTTON =
  'inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold whitespace-nowrap transition disabled:cursor-not-allowed'
export const PRIMARY =
  'bg-(--brand-blue) text-white enabled:hover:bg-(--brand-navy) disabled:bg-zinc-100 disabled:text-zinc-400'
export const SECONDARY =
  'bg-white text-(--brand-navy) ring-1 ring-zinc-300 ring-inset enabled:hover:bg-zinc-50 disabled:text-zinc-400'

// Champ de saisie et son libelle.
export const INPUT =
  'h-11 w-full rounded-xl bg-white px-3 text-sm text-(--brand-navy) ring-1 ring-zinc-300 ring-inset outline-none placeholder:text-zinc-400 focus:ring-2 focus:ring-(--brand-blue)'
export const LABEL = 'text-sm font-medium text-zinc-700'
