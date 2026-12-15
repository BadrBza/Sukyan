import { Link, NavLink, useLocation } from 'react-router'
import { UserIcon } from '../features/auth/components/UserIcon'
import { UserMenu } from '../features/auth/components/UserMenu'
import { useAuth } from '../features/auth/hooks/useAuth'
import { LogoMark } from '../shared/components/Logo'

// Pages des visiteurs posees sur le fond de cartes sombre (CardBackground).
const DARK_PAGES = ['/', '/commencer']

// Barre du haut, commune a toutes les pages : le logo a gauche (lien vers l'accueil), et a
// droite le profil (connecte) ou le lien "Me connecter". La navigation des comptes connectes
// est dans la sidebar. Fond translucide et flou, filet fin : elle se fond dans la page. Pendant
// le chargement de la session : rien a droite (pas de clignotement entre "Me connecter" et le
// profil).
export function Navbar() {
  const { user, isAnonymous } = useAuth()
  const { pathname } = useLocation()
  // Pages au fond sombre (voile bleu nuit) : l'accueil des visiteurs et Commencer. Texte blanc.
  const onDark = DARK_PAGES.includes(pathname) && isAnonymous

  return (
    <header
      className={`sticky top-0 z-10 border-b backdrop-blur-xl transition-colors ${
        onDark
          ? 'border-white/10 bg-(--brand-navy-dark)/30 text-white'
          : 'border-black/5 bg-(--surface)/80'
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
          className="flex h-11 items-center gap-2.5 font-(family-name:--font-logo) text-xl font-extrabold tracking-tight"
        >
          <LogoMark className="h-8 w-auto" />
          Sukyan
        </Link>
        {isAnonymous && (
          // En bleu sur la page de connexion.
          <NavLink
            to="/connexion"
            end
            className={({ isActive }) =>
              `flex h-11 items-center gap-1.5 px-2 text-sm font-medium transition sm:px-3 ${
                isActive
                  ? onDark
                    ? 'text-(--brand-blue-light)'
                    : 'text-(--brand-blue)'
                  : onDark
                    ? 'text-white/75 hover:text-white'
                    : 'text-zinc-600 hover:text-(--brand-navy-dark)'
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
