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

// Navigation des comptes connectes : colonne a gauche sur ordinateur, barre fixee en bas de
// l'ecran sur mobile (a portee du pouce), avec le scan au centre, mis en avant.
export function Sidebar() {
  return (
    <>
      <aside className="hidden w-56 shrink-0 border-r border-(--brand-navy)/10 bg-white/50 backdrop-blur-md lg:block">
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
                    `flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition ${
                      isActive
                        ? 'bg-(--brand-blue)/10 text-(--brand-blue)'
                        : 'text-zinc-600 hover:bg-zinc-100 hover:text-(--brand-navy)'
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

      {/* Fond blanc ; textes et bouton de scan en bleu nuit, comme le footer. Au-dessus du
          contenu, et de la zone du geste d'accueil sur les ecrans sans bouton. */}
      <nav
        aria-label="Navigation principale"
        className="fixed inset-x-0 bottom-0 z-20 border-t border-(--brand-navy)/10 bg-white/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
      >
        <ul className="grid h-16 grid-cols-3">
          {NAV_ITEMS.map(({ to, label, Icon, end, isPrimary }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex h-full flex-col items-center justify-center gap-1 text-xs font-semibold transition ${
                    isActive ? 'text-(--brand-blue)' : 'text-(--brand-navy-dark)'
                  }`
                }
              >
                {isPrimary ? (
                  // L'action principale : rond bleu nuit (comme le footer) qui depasse de la
                  // barre.
                  <span className="-mt-7 flex size-13 items-center justify-center rounded-full bg-(--brand-navy-dark) text-white shadow-lg ring-4 ring-white">
                    <Icon className="size-6" />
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
