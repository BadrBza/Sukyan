import { formatPrice } from '../../../shared/lib/price'
import type { PortfolioCardItemProps } from '../types'
import { CardCaption } from './CardCaption'
import { CardImage } from './CardImage'

// Une carte du portfolio, epuree : image officielle (ou cadre vide), nom, extension, etat et
// prix estime le jour de l'ajout. Toute la carte ouvre l'apercu 3D, ou l'on peut aussi la
// retirer (pas de bouton "Retirer" dans la grille : pas de retrait par erreur sur mobile).
export function PortfolioCardItem({ card, onPreview }: PortfolioCardItemProps) {
  return (
    // Le bouton est sur l'image (sans position) : son ::after se place sur le <li> et couvre
    // toute la carte (clic n'importe ou), et le nom et le prix restent du texte lu par les
    // lecteurs d'ecran.
    <li className="group relative flex flex-col rounded-3xl bg-white p-2.5 transition active:scale-[0.98] has-focus-visible:ring-2 has-focus-visible:ring-(--brand-blue) sm:p-3">
      <button
        type="button"
        onClick={() => onPreview(card)}
        aria-label={`Voir ${card.name} en 3D`}
        className="cursor-pointer outline-none after:absolute after:inset-0 after:rounded-3xl after:content-['']"
      >
        <span className="relative block">
          <CardImage
            card={card}
            className="transition duration-300 group-hover:scale-[1.02] motion-reduce:transition-none"
          />
          {/* Toujours visible : sur mobile, pas de survol pour deviner que l'image s'ouvre. */}
          <span
            aria-hidden="true"
            className="absolute right-2 bottom-2 rounded-full bg-black/40 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur-sm"
          >
            3D
          </span>
        </span>
      </button>

      <div className="mt-2.5 flex-1 px-0.5">
        <CardCaption card={card} />
        <div className="mt-2 flex items-center justify-between gap-2">
          <span
            title="État de la carte (échelle Cardmarket)"
            className="rounded-md bg-(--surface) px-1.5 py-0.5 text-xs font-medium text-zinc-600"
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
    </li>
  )
}
