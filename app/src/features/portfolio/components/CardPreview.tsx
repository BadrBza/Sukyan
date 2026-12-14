import { useEffect, useRef } from 'react'
import { formatPrice } from '../../../shared/lib/price'
import { BUTTON, SECONDARY_ON_DARK } from '../../../shared/ui/styles'
import { useCardRotation } from '../hooks/useCardRotation'
import type { CardPreviewProps } from '../types'
import { Card3D } from './Card3D'

// Apercu 3D d'une carte du portfolio, en plein ecran sur un fond bleu nuit. Fenetre native
// (<dialog>) : Echap la ferme et le focus y reste tant qu'elle est ouverte. Un clic a cote de la
// carte la ferme aussi.
export function CardPreview({ card, onClose }: CardPreviewProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const rotation = useCardRotation()

  useEffect(() => {
    // Deja ouverte si l'effet est rejoue (StrictMode en developpement).
    if (dialogRef.current?.open === false) dialogRef.current.showModal()
  }, [])

  const close = () => dialogRef.current?.close()

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-label={`Aperçu 3D : ${card.name}`}
      className="m-0 size-full max-h-none max-w-none border-0 bg-transparent p-0 text-white backdrop:bg-(--brand-navy-dark)/85 backdrop:backdrop-blur-sm"
    >
      {/* Le fond : un clic dessus (pas sur son contenu) ferme la fenetre. */}
      <div
        onClick={(event) => event.target === event.currentTarget && close()}
        className="flex min-h-full flex-col items-center justify-center gap-5 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]"
      >
        {/* Grande, sans depasser : 62 % de la hauteur de l'ecran (560 px au plus), 85 % de sa
            largeur. */}
        <div className="w-[min(85vw,calc(min(62svh,560px)*63/88))]">
          <Card3D card={card} rotation={rotation} />
        </div>

        <div className="text-center">
          <h2 className="font-(family-name:--font-display) text-xl font-extrabold tracking-tight">
            {card.name}
          </h2>
          <p className="mt-1 text-sm text-white/70">
            {card.set_name} · {card.number}
          </p>
          <p className="mt-2 flex items-center justify-center gap-2 text-sm">
            <span
              title="État de la carte (échelle Cardmarket)"
              className="rounded-md bg-white/10 px-1.5 py-0.5 text-xs font-medium"
            >
              {card.condition}
            </span>
            <span className="font-semibold tabular-nums">{formatPrice(card.estimated_price)}</span>
          </p>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={rotation.flip}
            className={`${BUTTON} bg-white text-(--brand-navy) hover:bg-zinc-100`}
          >
            Retourner
          </button>
          <button type="button" onClick={close} className={`${BUTTON} ${SECONDARY_ON_DARK}`}>
            Fermer
          </button>
        </div>
        <p className="text-xs text-white/60">Glisse la carte pour la faire tourner.</p>
      </div>
    </dialog>
  )
}
