export interface LogoMarkProps {
  className?: string
  paper?: string // couleur de l'interieur des cartes : celle du fond, pour masquer les cartes de derriere
}

// Cartes de l'eventail, de la plus en arriere a celle de devant : angle autour du pivot (bas
// gauche de la carte de devant).
const FAN_ANGLES = [-40, -30, -20, -10, 0]

// Logo du site : un eventail de cartes a jouer. Le contour prend la couleur du texte
// (currentColor) : bleu nuit dans la navbar, blanc dans le footer.
export function LogoMark({ className = 'size-10', paper = 'white' }: LogoMarkProps) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      {FAN_ANGLES.map((angle) => (
        <rect
          key={angle}
          x="19"
          y="8"
          width="16"
          height="24"
          rx="3.5"
          transform={`rotate(${angle} 18 35)`}
          fill={paper}
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  )
}
