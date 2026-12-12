import { Link } from 'react-router'
import { LogoMark } from './Logo'

// Pied de page, commun a toutes les pages : logo, slogan, mentions.
export function Footer() {
  return (
    <footer className="bg-(--brand-navy-dark) text-white">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 font-(family-name:--font-display) text-lg font-extrabold"
        >
          <LogoMark className="size-7" paper="var(--brand-navy-dark)" />
          Sukyan
        </Link>
        <p className="mt-2 text-sm text-white/70">Le prix de tes cartes, en une photo.</p>
        <p className="mt-8 border-t border-white/20 pt-6 text-xs text-white/60">
          © 2026 Sukyan · Projet de fan, non affilié à Pokémon, Nintendo, Creatures ou GAME FREAK.
        </p>
      </div>
    </footer>
  )
}
