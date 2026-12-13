import { Navigate } from 'react-router'
import { AuthCard } from '../../features/auth/components/AuthCard'
import { RegisterForm } from '../../features/auth/components/RegisterForm'
import { useAuth } from '../../features/auth/hooks/useAuth'

// Inscription. Le backend connecte directement apres l'inscription : retour a l'accueil (de
// meme si on est deja connecte).
export function RegisterPage() {
  const { user } = useAuth()
  if (user) return <Navigate to="/" replace />

  return (
    <AuthCard
      title="Créer un compte"
      subtitle="Pour retrouver tes cartes et leurs prix."
      switchTo={{ question: 'Déjà un compte ?', label: 'Se connecter', to: '/connexion' }}
    >
      <RegisterForm />
    </AuthCard>
  )
}
