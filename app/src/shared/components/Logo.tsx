export interface LogoMarkProps {
  className?: string
}

// Logo du site : une carte a jouer (contour arrondi, une enseigne dans chaque coin, une etoile
// et une goutte au centre). Tout prend la couleur du texte (currentColor) : bleu nuit sur fond
// clair, blanc sur fond sombre. L'interieur de la carte est transparent. Donner une hauteur
// (h-8 w-auto) : la largeur suit les proportions de la carte.
export function LogoMark({ className = 'h-10 w-auto' }: LogoMarkProps) {
  return (
    <svg viewBox="0 0 200 280" className={className} fill="currentColor" aria-hidden="true">
      <rect
        x="12"
        y="12"
        width="176"
        height="256"
        rx="22"
        fill="none"
        stroke="currentColor"
        strokeWidth="16"
      />
      {/* carreau, pique, trefle, coeur */}
      <polygon points="45,36 57,56 45,76 33,56" />
      <path d="M155 34 C150 44 137 51 137 61 C137 69 146 73 152 67 L149 79 L161 79 L158 67 C164 73 173 69 173 61 C173 51 160 44 155 34 Z" />
      <circle cx="45" cy="212" r="8.5" />
      <circle cx="36" cy="226" r="8.5" />
      <circle cx="54" cy="226" r="8.5" />
      <circle cx="45" cy="222" r="7" />
      <polygon points="45,222 39,244 51,244" />
      <path d="M155 245 C140 233 136 224 139 217 C142 210 151 209 155 216 C159 209 168 210 171 217 C174 224 170 233 155 245 Z" />
      {/* etoile et goutte */}
      <polygon points="69.7,111.3 80.1,130.5 101.9,128.4 86.8,144.3 95.5,164.3 75.8,154.9 59.4,169.4 62.3,147.7 43.5,136.6 65,132.6" />
      <path d="M134 106 C142 121 153 133 153 147 A19 19 0 0 1 115 147 C115 133 126 121 134 106 Z" />
    </svg>
  )
}
