import { Link } from 'react-router'
import { LogoMark } from './Logo'

// Pied de page, commun a toutes les pages : logo, slogan, mentions (dont la source des donnees,
// obligatoire : "Donnees : ValoTCG" avec un lien). Clair et discret (facon Apple) : fond gris
// de la page, filet fin, petit texte gris.
export function Footer() {
  return (
    <footer className="border-t border-black/5 bg-(--surface) text-zinc-500">
      <div className="mx-auto max-w-6xl px-6 py-8">
        <Link
          to="/"
          className="inline-flex h-11 items-center gap-2 font-(family-name:--font-logo) text-base font-extrabold text-(--brand-navy-dark)"
        >
          <LogoMark className="h-6 w-auto" />
          Sukyan
        </Link>
        <p className="text-sm">Le prix de tes cartes, en une photo.</p>
        <p className="mt-6 border-t border-black/5 pt-5 text-xs">
          © 2026 Sukyan · Projet de fan, non affilié à Pokémon, Nintendo, Creatures ou GAME FREAK. ·
          Données :{' '}
          <a
            href="https://valotcg.com"
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-2 hover:text-(--brand-navy-dark)"
          >
            ValoTCG
          </a>
        </p>
      </div>
    </footer>
  )
}
