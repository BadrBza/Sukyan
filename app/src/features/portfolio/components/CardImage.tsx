import { useState } from 'react'
import type { CardImageProps } from '../types'

// Image officielle d'une carte du portfolio, au format d'une carte Pokemon (63 x 88 mm). Cadre
// gris si la carte n'a pas d'image ou si elle ne charge pas.
export function CardImage({ card, className = '' }: CardImageProps) {
  const [isBroken, setIsBroken] = useState(false)

  return (
    <div
      className={`flex aspect-[63/88] shrink-0 items-center justify-center overflow-hidden rounded-xl bg-(--surface) ${className}`}
    >
      {card.image_url && !isBroken ? (
        <img
          src={card.image_url}
          alt={card.name}
          loading="lazy"
          onError={() => setIsBroken(true)}
          className="size-full object-contain"
        />
      ) : (
        <span className="px-1 text-center text-xs text-zinc-400">Pas d'image</span>
      )}
    </div>
  )
}
