import { Navigate } from 'react-router'
import { AuthCard } from '../../features/auth/components/AuthCard'
import { LoginForm } from '../../features/auth/components/LoginForm'
import { useAuth } from '../../features/auth/hooks/useAuth'

// Connexion. Une fois connecte (ou si on l'est deja), retour a l'accueil.
export function LoginPage() {
  const { user } = useAuth()
  if (user) return <Navigate to="/" replace />

  return (
    <AuthCard
      title="Se connecter"
      subtitle="Content de te revoir."
      switchTo={{
        question: 'Pas encore de compte ?',
        label: 'Créer un compte',
        to: '/inscription',
      }}
    >
      <LoginForm />
    </AuthCard>
  )
}
