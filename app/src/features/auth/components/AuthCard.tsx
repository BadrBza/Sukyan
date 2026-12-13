import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { PageHeader } from '../../../shared/ui/PageHeader'
import { PANEL } from '../../../shared/ui/styles'
import { CardBackground } from '../../showcase/components/CardBackground'

export interface AuthCardProps {
  title: string
  subtitle: string
  children: ReactNode // le formulaire
  // Lien vers l'autre formulaire, sous le bloc : "Pas encore de compte ? Créer un compte".
  switchTo: { question: string; label: string; to: string }
}

// Cadre commun des pages de connexion et d'inscription : titre, formulaire dans un bloc blanc
// centre, lien en dessous ; sur le fond de cartes discret, comme la page de scan.
export function AuthCard({ title, subtitle, children, switchTo }: AuthCardProps) {
  return (
    <div className="mx-auto w-full max-w-md px-4 py-6 sm:py-10">
      <CardBackground variant="subtle" />
      <PageHeader title={title} subtitle={subtitle} />
      <div className={`mt-6 sm:mt-8 ${PANEL}`}>{children}</div>
      <p className="mt-4 text-center text-sm text-zinc-600">
        {switchTo.question}{' '}
        <Link to={switchTo.to} className="font-semibold text-(--brand-blue) hover:underline">
          {switchTo.label}
        </Link>
      </p>
    </div>
  )
}
