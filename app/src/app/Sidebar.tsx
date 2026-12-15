import { NavLink } from 'react-router'
import { CardsIcon, HomeIcon, ScanIcon } from '../shared/components/NavIcons'

// Pages de la navigation des comptes connectes. "end" : le lien de l'accueil n'est actif que
// sur "/" (sinon il le serait sur toutes les pages). isPrimary : l'action principale (le scan),
// mise en avant dans la barre du bas.
const NAV_ITEMS = [
  { to: '/', label: 'Accueil', Icon: HomeIcon, end: true, isPrimary: false },
  { to: '/scan', label: 'Scanner', Icon: ScanIcon, end: false, isPrimary: true },
  { to: '/portfolio', label: 'Portfolio', Icon: CardsIcon, end: false, isPrimary: false },
]

// Navigation des comptes connectes : colonne a gauche sur ordinateur, barre d'onglets fixee en
// bas de l'ecran sur mobile (a portee du pouce), facon iOS : translucide, filet fin, trois
// onglets egaux, le scan au centre sur une pastille bleue.
export function Sidebar() {
  return (
    <>
      <aside className="hidden w-56 shrink-0 border-r border-black/5 lg:block">
        {/* Collee sous la navbar (4rem) pendant le defilement. Icones a 24 px du bord, comme le
            logo de la navbar. */}
        <nav aria-label="Navigation principale" className="sticky top-16 p-3">
          <ul className="flex flex-col gap-1">
            {NAV_ITEMS.map(({ to, label, Icon, end }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition ${
                      isActive
                        ? 'bg-(--brand-blue)/10 text-(--brand-blue)'
                        : 'text-zinc-600 hover:bg-black/5 hover:text-(--brand-navy-dark)'
                    }`
                  }
                >
                  <Icon className="size-5" />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      {/* Au-dessus du contenu, et de la zone du geste d'accueil sur les ecrans sans bouton. */}
      <nav
        aria-label="Navigation principale"
        className="fixed inset-x-0 bottom-0 z-20 border-t border-black/10 bg-(--surface)/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
      >
        <ul className="grid h-16 grid-cols-3">
          {NAV_ITEMS.map(({ to, label, Icon, end, isPrimary }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex h-full flex-col items-center justify-center gap-1 text-[11px] font-medium transition active:opacity-60 ${
                    isActive ? 'text-(--brand-blue)' : 'text-zinc-500'
                  }`
                }
              >
                {isPrimary ? (
                  // L'action principale : icone blanche sur une pastille bleue, dans la barre.
                  <span className="flex h-8 w-12 items-center justify-center rounded-full bg-(--brand-blue) text-white">
                    <Icon className="size-5" />
                  </span>
                ) : (
                  <Icon className="size-6" />
                )}
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </>
  )
}
