import { useState } from 'react'
import { Link, Navigate } from 'react-router'
import { useAuth } from '../../features/auth/hooks/useAuth'
import { CardPreview } from '../../features/portfolio/components/CardPreview'
import { PortfolioCardItem } from '../../features/portfolio/components/PortfolioCardItem'
import { PortfolioFilters } from '../../features/portfolio/components/PortfolioFilters'
import { TotalValueCard } from '../../features/portfolio/components/TotalValueCard'
import { usePortfolio } from '../../features/portfolio/hooks/usePortfolio'
import { countByRange, filterByPrice, sortCards } from '../../features/portfolio/lib/filters'
import type { CardSort, PortfolioCard, PriceRangeId } from '../../features/portfolio/types'
import { CardBackground } from '../../features/showcase/components/CardBackground'
import { FormAlert } from '../../shared/ui/FormAlert'
import { PageHeader } from '../../shared/ui/PageHeader'
import { BUTTON, PANEL, PRIMARY } from '../../shared/ui/styles'

// Portfolio : reserve aux comptes connectes (sinon, page de connexion). Rien pendant le
// chargement de la session, pour ne pas renvoyer a tort vers la connexion.
export function PortfolioPage() {
  const { user, isAnonymous } = useAuth()
  if (isAnonymous) return <Navigate to="/connexion" replace />
  if (!user) return null
  return <PortfolioContent />
}

// Les cartes ajoutees apres un scan : leur valeur totale en tete, puis la grille, filtrable par
// tranche de prix et triable. Un clic sur une carte ouvre son apercu 3D.
function PortfolioContent() {
  const { portfolio, error, isLoading, remove } = usePortfolio()
  const [range, setRange] = useState<PriceRangeId>('all')
  const [sort, setSort] = useState<CardSort>('recent')
  const [previewCard, setPreviewCard] = useState<PortfolioCard | null>(null)
  const cards = portfolio?.cards ?? []
  const shownCards = sortCards(filterByPrice(cards, range), sort)

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
      <CardBackground variant="subtle" />
      <PageHeader title="Mon portfolio" />

      <div className="mt-6 flex flex-col gap-6 sm:mt-8">
        {isLoading && <p className="text-center text-sm text-zinc-500">Chargement…</p>}
        {error && (
          <div className="mx-auto w-full max-w-xl">
            <FormAlert message={error} />
          </div>
        )}
        {portfolio && cards.length === 0 && (
          <div className={`${PANEL} mx-auto flex max-w-md flex-col items-center gap-4 text-center`}>
            <p className="text-sm text-zinc-600">
              Ton portfolio est vide. Scanne une carte, puis ajoute-la depuis le résultat.
            </p>
            <Link to="/scan" className={`${BUTTON} ${PRIMARY} hover:bg-(--brand-navy)`}>
              Scanner une carte
            </Link>
          </div>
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
                  <PortfolioCardItem
                    key={card.id}
                    card={card}
                    onRemove={remove}
                    onPreview={setPreviewCard}
                  />
                ))}
              </ul>
            ) : (
              <p className={`${PANEL} text-center text-sm text-zinc-600`}>
                Aucune carte dans cette tranche de prix.
              </p>
            )}
          </>
        )}
      </div>
      {previewCard && <CardPreview card={previewCard} onClose={() => setPreviewCard(null)} />}
    </div>
  )
}
