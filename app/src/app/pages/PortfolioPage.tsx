import { useState } from 'react'
import { CardPreview } from '../../features/portfolio/components/CardPreview'
import { EmptyCollection } from '../../features/portfolio/components/EmptyCollection'
import { PortfolioCardItem } from '../../features/portfolio/components/PortfolioCardItem'
import { PortfolioFilters } from '../../features/portfolio/components/PortfolioFilters'
import { TotalValueCard } from '../../features/portfolio/components/TotalValueCard'
import { usePortfolio } from '../../features/portfolio/hooks/usePortfolio'
import { countByRange, filterByPrice, sortCards } from '../../features/portfolio/lib/filters'
import type { CardSort, PortfolioCard, PriceRangeId } from '../../features/portfolio/types'
import { FormAlert } from '../../shared/ui/FormAlert'
import { PageHeader } from '../../shared/ui/PageHeader'
import { CARD, PAGE } from '../../shared/ui/styles'

// Portfolio (comptes connectes, voir RequireAuth) : les cartes ajoutees apres un scan, leur valeur
// totale en tete, puis la grille, filtrable par tranche de prix et triable. Un clic sur une carte
// ouvre son apercu 3D, ou l'on peut aussi la retirer.
export function PortfolioPage() {
  const { portfolio, error, isLoading, remove } = usePortfolio()
  const [range, setRange] = useState<PriceRangeId>('all')
  const [sort, setSort] = useState<CardSort>('recent')
  const [previewCard, setPreviewCard] = useState<PortfolioCard | null>(null)
  const cards = portfolio?.cards ?? []
  const shownCards = sortCards(filterByPrice(cards, range), sort)

  return (
    <div className={PAGE}>
      <PageHeader title="Mon portfolio" />

      <div className="mt-5 flex flex-col gap-4 sm:mt-8 sm:gap-6">
        {isLoading && <p className="text-center text-sm text-zinc-500">Chargement…</p>}
        {error && (
          <div className="mx-auto w-full max-w-xl">
            <FormAlert message={error} />
          </div>
        )}
        {portfolio && cards.length === 0 && (
          <EmptyCollection message="Ton portfolio est vide. Scanne une carte, puis ajoute-la depuis le résultat." />
        )}
        {portfolio && cards.length > 0 && (
          <>
            <TotalValueCard total={portfolio.total_value} count={cards.length} />
            <PortfolioFilters
              range={range}
              onRangeChange={setRange}
              sort={sort}
              onSortChange={setSort}
              counts={countByRange(cards)}
              shown={shownCards.length}
            />
            {shownCards.length > 0 ? (
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
                {shownCards.map((card) => (
                  <PortfolioCardItem key={card.id} card={card} onPreview={setPreviewCard} />
                ))}
              </ul>
            ) : (
              <p className={`${CARD} text-center text-zinc-500`}>
                Aucune carte dans cette tranche de prix.
              </p>
            )}
          </>
        )}
      </div>
      {previewCard && (
        <CardPreview card={previewCard} onClose={() => setPreviewCard(null)} onRemove={remove} />
      )}
    </div>
  )
}
