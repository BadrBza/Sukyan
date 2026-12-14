import { useSubmit } from '../../../shared/hooks/useSubmit'
import { formatPrice } from '../../../shared/lib/price'
import type { PortfolioCardItemProps } from '../types'
import { CardCaption } from './CardCaption'
import { CardImage } from './CardImage'

// Une carte du portfolio : image officielle (ou cadre vide), nom, extension, etat, prix estime
// le jour de l'ajout, et le bouton pour la retirer. Un clic sur l'image ouvre l'apercu 3D.
export function PortfolioCardItem({ card, onRemove, onPreview }: PortfolioCardItemProps) {
  const { run, isSending, error } = useSubmit()

  return (
    <li className="flex flex-col rounded-2xl bg-white p-3 shadow-sm ring-1 ring-zinc-200">
      <button
        type="button"
        onClick={() => onPreview(card)}
        aria-label={`Voir ${card.name} en 3D`}
        className="group relative cursor-pointer rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-(--brand-blue) focus-visible:ring-offset-2"
      >
        <CardImage
          card={card}
          className="transition duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
        />
        {/* Toujours visible : sur mobile, pas de survol pour deviner que l'image s'ouvre. */}
        <span
          aria-hidden="true"
          className="absolute right-2 bottom-2 rounded-full bg-(--brand-navy-dark)/80 px-2 py-0.5 text-[11px] font-semibold text-white"
        >
          3D
        </span>
      </button>

      <div className="mt-3 flex-1">
        <CardCaption card={card} />
        <div className="mt-2 flex items-center justify-between gap-2">
          <span
            title="État de la carte (échelle Cardmarket)"
            className="rounded-md bg-zinc-100 px-1.5 py-0.5 text-xs font-medium text-zinc-600"
          >
            {card.condition}
          </span>
          <span
            title="Prix estimé pour cet état, au jour de l'ajout"
            className="font-semibold tabular-nums"
          >
            {formatPrice(card.estimated_price)}
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={() => void run(() => onRemove(card.id))}
        disabled={isSending}
        className="mt-3 cursor-pointer rounded-lg py-1.5 text-sm text-zinc-500 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-wait disabled:opacity-60"
      >
        {isSending ? 'Retrait…' : 'Retirer'}
      </button>
      {error && (
        <p role="alert" className="mt-1 text-center text-xs text-red-600">
          {error}
        </p>
      )}
    </li>
  )
}
