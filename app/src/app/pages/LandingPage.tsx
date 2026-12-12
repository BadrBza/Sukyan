import { Link } from 'react-router'
import { CardBackground } from '../../features/showcase/components/CardBackground'

// Page d'accueil : titre et bouton vers le scan, en blanc sur le fond anime de cartes (assombri
// par un voile bleu nuit pour que le texte reste lisible).
export function LandingPage() {
  return (
    <div className="flex flex-1 items-center justify-center px-6 py-24 text-center text-white">
      <CardBackground variant="hero" />
      <div className="max-w-3xl">
        <h1 className="font-(family-name:--font-display) text-4xl font-extrabold tracking-tight text-balance text-shadow-md sm:text-6xl">
          Le prix de ta carte, <span className="text-(--brand-blue-light)">en une photo.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-base text-pretty text-white/85 text-shadow-sm sm:text-lg">
          Une photo de ta carte Pokémon, et on te donne son prix.
        </p>
        <Link
          to="/scan"
          className="mt-8 inline-flex h-12 items-center justify-center rounded-xl bg-(--brand-blue) px-6 font-semibold transition hover:bg-(--brand-navy)"
        >
          Scanner une carte
        </Link>
      </div>
    </div>
  )
}
