import { Outlet } from 'react-router'
import { Footer } from '../shared/components/Footer'
import { Navbar } from '../shared/components/Navbar'

// Cadre commun a toutes les pages : navbar en haut, la page au milieu, footer en bas.
export function Layout() {
  return (
    // Pas de fond ici : il cacherait le fond anime des pages (le blanc est sur <body>).
    <div className="flex min-h-screen flex-col text-(--brand-navy)">
      <Navbar />
      {/* Au moins tout l'ecran sous la navbar (4rem) : le footer n'apparait qu'en defilant. */}
      <main className="flex min-h-[calc(100svh-4rem)] flex-1 flex-col">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
