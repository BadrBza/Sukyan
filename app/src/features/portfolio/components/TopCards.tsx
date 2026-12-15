import { Link } from 'react-router'
import { ChevronRightIcon } from '../../../shared/components/NavIcons'
import { formatPrice } from '../../../shared/lib/price'
import { CARD, TEXT_LINK } from '../../../shared/ui/styles'
import type { TopCardsProps } from '../types'
import { CardCaption } from './CardCaption'
import { CardImage } from './CardImage'

// Classement des cartes les plus cheres de la collection, avec un lien vers le portfolio.
export function TopCards({ cards }: TopCardsProps) {
  return (
    <section className={CARD} aria-labelledby="top-cards-title">
      <div className="flex items-baseline justify-between gap-3">
        <h2
          id="top-cards-title"
          className="font-(family-name:--font-display) text-xl font-bold tracking-tight"
        >
          Tes cartes les plus chères
        </h2>
        {/* 44 px de zone tactile, sans agrandir l'en-tete (marges negatives). */}
        <Link to="/portfolio" className={`${TEXT_LINK} -my-3 h-11 shrink-0 text-sm`}>
          Voir tout
          <ChevronRightIcon className="size-4" />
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
