import { useAuth } from '../../features/auth/hooks/useAuth'
import { DashboardPage } from './DashboardPage'
import { LandingPage } from './LandingPage'

// Accueil : la page de presentation pour les visiteurs, le recap de la collection pour les
// comptes connectes. Rien pendant le chargement de la session (pas de clignotement entre les
// deux).
export function HomePage() {
  const { user, isAnonymous } = useAuth()
  if (isAnonymous) return <LandingPage />
  if (!user) return null
  return <DashboardPage user={user} />
}
