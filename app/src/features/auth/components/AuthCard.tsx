import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { PageHeader } from '../../../shared/ui/PageHeader'
import { CARD, TEXT_LINK } from '../../../shared/ui/styles'

export interface AuthCardProps {
  title: string
  subtitle: string
  children: ReactNode // le formulaire
  // Lien vers l'autre formulaire, sous le bloc : "Pas encore de compte ? Créer un compte".
  switchTo: { question: string; label: string; to: string }
}

// Cadre commun des pages de connexion et d'inscription : grand titre, formulaire dans une carte
// blanche sur le fond gris, lien vers l'autre formulaire en dessous.
export function AuthCard({ title, subtitle, children, switchTo }: AuthCardProps) {
  return (
    <div className="mx-auto w-full max-w-md px-4 py-6 sm:py-10">
      <PageHeader title={title} subtitle={subtitle} />
      <div className={`mt-5 sm:mt-8 ${CARD}`}>{children}</div>
      <p className="mt-5 text-center text-sm text-zinc-500">
        {switchTo.question}{' '}
        <Link to={switchTo.to} className={TEXT_LINK}>
          {switchTo.label}
        </Link>
      </p>
    </div>
  )
}
