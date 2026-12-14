import { Link } from 'react-router'
import type { User } from '../../features/auth/types'
import { GrowthChart } from '../../features/portfolio/components/GrowthChart'
import { TopCards } from '../../features/portfolio/components/TopCards'
import { TotalValueCard } from '../../features/portfolio/components/TotalValueCard'
import { usePortfolio } from '../../features/portfolio/hooks/usePortfolio'
import { growthSeries, topCards } from '../../features/portfolio/lib/stats'
import { CardBackground } from '../../features/showcase/components/CardBackground'
import { FormAlert } from '../../shared/ui/FormAlert'
import { BUTTON, PANEL, SECONDARY_ON_DARK } from '../../shared/ui/styles'

// Accueil d'un compte connecte : le recap de la collection (valeur totale, courbe de croissance,
// top 5 des cartes les plus cheres). Le scan est dans la navigation (sidebar, barre du bas).
export function DashboardPage({ user }: { user: User }) {
  const { portfolio, error, isLoading } = usePortfolio()
  const cards = portfolio?.cards ?? []

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
      <CardBackground variant="subtle" />
      <h1 className="truncate font-(family-name:--font-display) text-2xl font-extrabold tracking-tight sm:text-3xl">
        Bonjour {user.username}
      </h1>

      <div className="mt-6 flex flex-col gap-4 sm:mt-8 sm:gap-6">
        {isLoading && <p className="text-center text-sm text-zinc-500">Chargement…</p>}
        {error && <FormAlert message={error} />}
        {portfolio && cards.length === 0 && (
          <p className={`${PANEL} text-center text-sm text-zinc-600`}>
            Ta collection est vide pour l'instant. Scanne une carte, puis ajoute-la depuis le
            résultat : sa valeur apparaîtra ici.
          </p>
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
