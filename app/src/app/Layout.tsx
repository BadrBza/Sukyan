import { Outlet } from 'react-router'
import { useAuth } from '../features/auth/hooks/useAuth'
import { Footer } from '../shared/components/Footer'
import { Navbar } from './Navbar'
import { Sidebar } from './Sidebar'

// Cadre commun a toutes les pages : navbar en haut, la page au milieu, footer en bas. Pour un
// compte connecte, la sidebar s'ajoute a gauche de la page (ou en bas de l'ecran sur mobile).
export function Layout() {
  const { user } = useAuth()

  return (
    // Pas de fond ici : il cacherait le fond anime des pages vitrines (le gris est sur <body>).
    // Sur mobile, un compte connecte a la barre de navigation fixee en bas (4rem + la zone du
    // geste d'accueil) : la marge du bas laisse le footer visible au-dessus.
    <div
      className={`flex min-h-screen flex-col text-(--brand-navy-dark) ${
        user ? 'pb-[calc(4rem+env(safe-area-inset-bottom))] lg:pb-0' : ''
      }`}
    >
      <Navbar />
      <div className="flex flex-1">
        {user && <Sidebar />}
        {/* Au moins tout l'ecran sous la navbar (4rem) : le footer n'apparait qu'en defilant.
            min-w-0 : le contenu large (graphique, grilles) reste dans sa colonne. */}
        <main className="flex min-h-[calc(100svh-4rem)] min-w-0 flex-1 flex-col">
          <Outlet />
        </main>
      </div>
      <Footer />
    </div>
  )
}
