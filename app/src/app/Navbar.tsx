import { Link, NavLink, useLocation } from 'react-router'
import { UserIcon } from '../features/auth/components/UserIcon'
import { UserMenu } from '../features/auth/components/UserMenu'
import { useAuth } from '../features/auth/hooks/useAuth'
import { LogoMark } from '../shared/components/Logo'

// Pages des visiteurs posees sur le fond de cartes sombre (CardBackground variant="hero").
const DARK_PAGES = ['/', '/commencer']

// Barre du haut, commune a toutes les pages : le logo a gauche (lien vers l'accueil), et a
// droite le profil (connecte) ou le lien "Me connecter". La navigation des comptes connectes
// est dans la sidebar. Fond transparent et flou : elle se fond dans le fond de la page. Pendant
// le chargement de la session : rien a droite (pas de clignotement entre "Me connecter" et le
// profil).
export function Navbar() {
  const { user, isAnonymous } = useAuth()
  const { pathname } = useLocation()
  // Pages au fond sombre (voile bleu nuit) : l'accueil des visiteurs et Commencer. Texte blanc.
  const onDark = DARK_PAGES.includes(pathname) && isAnonymous

  return (
    <header
      className={`sticky top-0 z-10 border-b backdrop-blur-md transition-colors ${
        onDark
          ? 'border-white/10 bg-(--brand-navy-dark)/30 text-white'
          : 'border-(--brand-navy)/10 bg-white/50'
      }`}
    >
      {/* Avec la sidebar (compte connecte, ordinateur), toute la largeur : le logo s'aligne sur
          ses liens. */}
      <nav
        className={`mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 ${
          user ? 'lg:max-w-none' : ''
        }`}
      >
        <Link
          to="/"
          aria-label="Sukyan, retour à l'accueil"
          className="flex items-center gap-2.5 font-(family-name:--font-display) text-xl font-extrabold tracking-tight"
        >
          <LogoMark className="h-8 w-auto" />
          Sukyan
        </Link>
        {isAnonymous && (
          // Souligne en bleu sur la page de connexion.
          <NavLink
            to="/connexion"
            end
            className={({ isActive }) =>
              `flex items-center gap-1.5 border-b-2 px-2 py-2 text-sm font-semibold transition sm:px-3 ${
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
            <UserIcon className="size-5" />
            Me connecter
          </NavLink>
        )}
        {user && <UserMenu user={user} />}
      </nav>
    </header>
  )
}
