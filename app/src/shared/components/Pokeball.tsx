// Pokeball au trait noir epais : haut rouge, bas blanc, et un croissant plus sombre a droite pour
// le volume. Decorative. Couleurs fixes (pas celles du texte) : c'est l'objet des jeux.
//
// Dessin sur 32 x 32 : la boule a un rayon de 13. Le croissant d'ombre est la partie de la boule
// hors d'un cercle de meme rayon decale de 3 vers la gauche ; les deux cercles se coupent en
// x = 14.5, y = 16 -/+ 12.91.
export function Pokeball({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      {/* Ombre : toute la moitie, puis la partie eclairee par-dessus. */}
      <path d="M3 16a13 13 0 0 1 26 0z" fill="#df1b1b" />
      <path d="M3 16A13 13 0 0 1 14.5 3.09 13 13 0 0 1 26 16z" fill="#fe1f1f" />
      <path d="M3 16a13 13 0 0 0 26 0z" fill="#dfdfdf" />
      <path d="M3 16A13 13 0 0 0 14.5 28.91 13 13 0 0 0 26 16z" fill="#fff" />
      <g fill="none" stroke="var(--pokeball-ink)" strokeWidth="2.6">
        <circle cx="16" cy="16" r="13" />
        <path d="M3 16h26" />
      </g>
      <circle cx="16" cy="16" r="4.2" fill="#fff" stroke="var(--pokeball-ink)" strokeWidth="2.6" />
    </svg>
  )
}
