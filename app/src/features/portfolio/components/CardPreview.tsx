import { useEffect, useRef } from 'react'
import { useSubmit } from '../../../shared/hooks/useSubmit'
import { formatPrice } from '../../../shared/lib/price'
import { BUTTON, PRIMARY_ON_DARK, SECONDARY_ON_DARK } from '../../../shared/ui/styles'
import { useCardRotation } from '../hooks/useCardRotation'
import type { CardPreviewProps } from '../types'
import { Card3D } from './Card3D'

// Apercu 3D d'une carte du portfolio, en plein ecran sur un fond bleu nuit, avec le retrait de
// la carte (seul endroit ou l'on peut la retirer). Fenetre native (<dialog>) : Echap la ferme et
// le focus y reste tant qu'elle est ouverte. Un clic a cote de la carte la ferme aussi.
export function CardPreview({ card, onClose, onRemove }: CardPreviewProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const rotation = useCardRotation()
  const { run, isSending, error } = useSubmit()

  useEffect(() => {
    // Deja ouverte si l'effet est rejoue (StrictMode en developpement).
    if (dialogRef.current?.open === false) dialogRef.current.showModal()
  }, [])

  const close = () => dialogRef.current?.close()

  // La fenetre se ferme une fois la carte retiree ; en cas d'echec, l'erreur s'affiche dessous.
  function remove() {
    void run(async () => {
      await onRemove(card.id)
      close()
    })
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-label={`Aperçu 3D : ${card.name}`}
      className="m-0 size-full max-h-none max-w-none border-0 bg-transparent p-0 text-white backdrop:bg-(--brand-navy-dark)/85 backdrop:backdrop-blur-md"
    >
      {/* Le fond : un clic dessus (pas sur son contenu) ferme la fenetre. */}
      <div
        onClick={(event) => event.target === event.currentTarget && close()}
        className="flex min-h-full flex-col items-center justify-center gap-5 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]"
      >
        {/* Grande, sans depasser : 58 % de la hauteur de l'ecran (540 px au plus), 85 % de sa
            largeur ; la place restante va aux boutons, a portee du pouce sur mobile. */}
        <div className="w-[min(85vw,calc(min(58svh,540px)*63/88))]">
          <Card3D card={card} rotation={rotation} />
        </div>

        <div className="text-center">
          <h2 className="font-(family-name:--font-display) text-xl font-bold tracking-tight">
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

        <div className="flex w-full max-w-xs gap-3">
          <button
            type="button"
            onClick={rotation.flip}
            className={`${BUTTON} ${PRIMARY_ON_DARK} flex-1`}
          >
            Retourner
          </button>
          <button type="button" onClick={close} className={`${BUTTON} ${SECONDARY_ON_DARK} flex-1`}>
            Fermer
          </button>
        </div>
        <button
          type="button"
          onClick={remove}
          disabled={isSending}
          className="-mt-1 h-11 cursor-pointer px-4 text-sm font-medium text-red-300 transition hover:text-red-200 disabled:cursor-wait disabled:opacity-60"
        >
          {isSending ? 'Retrait…' : 'Retirer du portfolio'}
        </button>
        {error && (
          <p role="alert" className="-mt-3 text-center text-sm text-red-300">
            {error}
          </p>
        )}
        <p className="text-xs text-white/60">Glisse la carte pour la faire tourner.</p>
      </div>
    </dialog>
  )
}
