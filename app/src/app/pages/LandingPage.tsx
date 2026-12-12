import { Link } from 'react-router'
import { Header } from '../../shared/components/Header'

// Page d'accueil : un seul ecran, qui mene au scan.
export function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 text-zinc-900">
      <Header />
      <main className="flex flex-1 items-center justify-center px-6">
        <div className="max-w-2xl text-center">
          <p className="inline-flex rounded-full border border-zinc-200 bg-white px-3 py-1 text-sm text-zinc-600">
            Cartes Pokémon · Prix Cardmarket
          </p>
          <h1 className="mt-6 text-5xl font-semibold tracking-tight text-balance sm:text-6xl">
            Le prix de ta carte, en une photo.
          </h1>
          <p className="mx-auto mt-6 max-w-lg text-lg text-pretty text-zinc-500">
            Prends ta carte en photo : TcgScanner lit son nom et son numéro, puis trouve son prix.
          </p>
          <Link
            to="/scan"
            className="mt-10 inline-flex items-center gap-2 rounded-full bg-indigo-600 px-6 py-3 font-medium text-white shadow-sm transition hover:bg-indigo-700"
          >
            Scanner une carte <span aria-hidden="true">→</span>
          </Link>
        </div>
      </main>
    </div>
  )
}
