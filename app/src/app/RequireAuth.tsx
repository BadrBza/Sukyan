import { Navigate, Outlet } from 'react-router'
import { useAuth } from '../features/auth/hooks/useAuth'

// Pages reservees aux comptes connectes (scan, portfolio) : un visiteur est renvoye vers la
// connexion. Rien pendant le chargement de la session, pour ne pas le renvoyer a tort.
export function RequireAuth() {
  const { user, isAnonymous } = useAuth()
  if (isAnonymous) return <Navigate to="/connexion" replace />
  if (!user) return null
  return <Outlet />
}
