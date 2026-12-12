import { Link, NavLink, useLocation } from 'react-router'
import { LogoMark } from './Logo'

// L'accueil n'a pas de lien : on y revient par le logo.
const LINKS = [{ to: '/scan', label: 'Scanner' }]

// Pages au fond sombre (voile bleu nuit) : la navbar passe en texte blanc.
const DARK_PAGES = ['/']

// Barre du haut, commune a toutes les pages : le logo a gauche (lien vers l'accueil), les liens
// a droite. Fond transparent et flou : elle se fond dans le fond de la page. Le lien de la page
// ouverte est souligne en bleu.
export function Navbar() {
  const onDark = DARK_PAGES.includes(useLocation().pathname)

  return (
    <header
      className={`sticky top-0 z-10 border-b backdrop-blur-md transition-colors ${
        onDark
          ? 'border-white/10 bg-(--brand-navy-dark)/30 text-white'
          : 'border-(--brand-navy)/10 bg-white/50'
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          to="/"
          aria-label="Sukyan, retour à l'accueil"
          className="flex items-center gap-2.5 font-(family-name:--font-display) text-xl font-extrabold tracking-tight"
        >
          <LogoMark className="size-8" paper={onDark ? 'var(--brand-navy-dark)' : 'white'} />
          Sukyan
        </Link>
        <ul className="flex items-center sm:gap-2">
          {LINKS.map(({ to, label }) => (
            <li key={to}>
              <NavLink
                to={to}
                end
                className={({ isActive }) =>
                  `block border-b-2 px-2 py-2 text-sm font-semibold transition sm:px-3 ${
                    isActive
                      ? onDark
                        ? 'border-(--brand-blue-light)'
                        : 'border-(--brand-blue)'
                      : onDark
                        ? 'border-transparent text-white/70 hover:text-white'
                        : 'border-transparent text-zinc-500 hover:text-(--brand-navy)'
                  }`
                }
              >
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}
