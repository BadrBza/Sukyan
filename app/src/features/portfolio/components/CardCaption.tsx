import type { CardCaptionProps } from '../types'

// Nom de la carte, puis son extension et son numero en petit, tronques sur une ligne (le texte
// entier au survol). La taille du nom suit le texte du parent (className).
export function CardCaption({ card, className = '' }: CardCaptionProps) {
  const setAndNumber = `${card.set_name} · ${card.number}`

  return (
    <div className={`min-w-0 ${className}`}>
      <p className="truncate font-semibold" title={card.name}>
        {card.name}
      </p>
      <p className="truncate text-xs text-zinc-500" title={setAndNumber}>
        {setAndNumber}
      </p>
    </div>
  )
}
