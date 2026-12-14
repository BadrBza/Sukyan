import { Link } from 'react-router'
import { formatPrice } from '../../../shared/lib/price'
import { PANEL } from '../../../shared/ui/styles'
import type { TopCardsProps } from '../types'
import { CardCaption } from './CardCaption'
import { CardImage } from './CardImage'

// Classement des cartes les plus cheres de la collection, avec un lien vers le portfolio.
export function TopCards({ cards }: TopCardsProps) {
  return (
    <section className={PANEL} aria-labelledby="top-cards-title">
      <div className="flex items-baseline justify-between gap-3">
        <h2
          id="top-cards-title"
          className="font-(family-name:--font-display) text-lg font-bold tracking-tight"
        >
          Tes cartes les plus chères
        </h2>
        <Link
          to="/portfolio"
          className="shrink-0 text-sm font-semibold text-(--brand-blue) hover:underline"
        >
          Voir tout
        </Link>
      </div>

      {cards.length === 0 ? (
        <p className="mt-4 text-sm text-zinc-500">Aucune de tes cartes n'a de prix connu.</p>
      ) : (
        <ol className="mt-3 divide-y divide-zinc-100">
          {cards.map((card, index) => (
            <li key={card.id} className="flex items-center gap-3 py-2.5">
              {/* Le rang est deja donne par la liste numerotee aux lecteurs d'ecran. */}
              <span
                aria-hidden="true"
                className="w-4 shrink-0 text-center text-sm font-semibold text-zinc-400 tabular-nums"
              >
                {index + 1}
              </span>
              <CardImage card={card} className="w-11" />
              <CardCaption card={card} className="flex-1 text-sm" />
              <span className="shrink-0 text-sm font-semibold tabular-nums">
                {formatPrice(card.estimated_price)}
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
