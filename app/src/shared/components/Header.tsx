import type { ReactNode } from 'react'
import { Link } from 'react-router'

export interface HeaderProps {
  children?: ReactNode // contenu affiche a droite (ex : statut du backend)
}

// Barre du haut, commune a toutes les pages : le logo ramene a l'accueil.
export function Header({ children }: HeaderProps) {
  return (
    <header className="border-b border-zinc-200 bg-white/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
        <Link to="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <span className="grid size-7 place-items-center rounded-lg bg-indigo-600 text-sm text-white">
            T
          </span>
          TcgScanner
        </Link>
        {children}
      </div>
    </header>
  )
}
