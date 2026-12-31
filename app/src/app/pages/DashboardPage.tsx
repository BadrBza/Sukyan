import { Link } from 'react-router'
import type { User } from '../../features/auth/types'
import { EmptyCollection } from '../../features/portfolio/components/EmptyCollection'
import { GrowthChart } from '../../features/portfolio/components/GrowthChart'
import { TopCards } from '../../features/portfolio/components/TopCards'
import { TotalValueCard } from '../../features/portfolio/components/TotalValueCard'
import { usePortfolio } from '../../features/portfolio/hooks/usePortfolio'
import { growthSeries, topCards } from '../../features/portfolio/lib/stats'
import { FormAlert } from '../../shared/ui/FormAlert'
import { BUTTON, PAGE, SECONDARY_ON_DARK } from '../../shared/ui/styles'

// Accueil d'un compte connecte : le recap de la collection (valeur totale, courbe de croissance,
// top 5 des cartes les plus cheres). Le scan est dans la navigation (sidebar, barre du bas).
export function DashboardPage({ user }: { user: User }) {
  const { portfolio, error, isLoading } = usePortfolio()
  const cards = portfolio?.cards ?? []

  return (
    <div className={PAGE}>
      <h1 className="truncate text-3xl font-bold tracking-tight sm:text-4xl">
        Bonjour {user.username}
      </h1>

      <div className="mt-5 flex flex-col gap-4 sm:mt-8 sm:gap-6">
        {isLoading && <p className="text-center text-sm text-zinc-500">Chargement…</p>}
        {error && <FormAlert message={error} />}
        {portfolio && cards.length === 0 && (
          <EmptyCollection message="Ta collection est vide pour l'instant. Scanne une carte, puis ajoute-la depuis le résultat : sa valeur apparaîtra ici." />
        )}
        {portfolio && cards.length > 0 && (
          <>
            <TotalValueCard total={portfolio.total_value} count={cards.length}>
              <Link to="/portfolio" className={`${BUTTON} ${SECONDARY_ON_DARK} shrink-0`}>
                Voir mon portfolio
              </Link>
            </TotalValueCard>
            {/* Bureau large : la courbe sur 2/3, le top 5 sur le dernier tiers. grid-cols-1 :
                sinon la colonne s'elargit au plus long nom d'extension (debordement sur mobile). */}
            <div className="grid grid-cols-1 gap-4 sm:gap-6 xl:grid-cols-3">
              <div className="min-w-0 xl:col-span-2">
                <GrowthChart points={growthSeries(cards)} />
              </div>
              <TopCards cards={topCards(cards, 5)} />
            </div>
          </>
        )}
      </div>
    </div>
  )
}
