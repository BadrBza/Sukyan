import { Link } from 'react-router'
import { CardBackground } from '../../features/showcase/components/CardBackground'
import { HERO_BUTTON, SECONDARY_ON_DARK } from '../../shared/ui/styles'

// Page d'accueil des visiteurs (HomePage) : l'accroche, puis "Commencer" (les etapes de
// l'application et l'inscription, voir GetStartedPage) ou "Se connecter". Le scan est reserve
// aux comptes. En blanc sur le fond anime de cartes, assombri par un voile bleu nuit pour que le
// texte reste lisible.
export function LandingPage() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-white sm:py-24">
      <CardBackground variant="hero" />
      <div className="max-w-3xl text-center">
        <h1 className="font-(family-name:--font-display) text-4xl font-extrabold tracking-tight text-balance text-shadow-md sm:text-6xl">
          Le prix de ta carte, <span className="text-(--brand-blue-light)">en une photo.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-base text-pretty text-white/85 text-shadow-sm sm:text-lg">
          Scanne tes cartes Pokémon, découvre leur prix et suis la valeur de ta collection.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            to="/commencer"
            className={`${HERO_BUTTON} bg-(--brand-blue) hover:bg-(--brand-navy)`}
          >
            Commencer
          </Link>
          <Link to="/connexion" className={`${HERO_BUTTON} ${SECONDARY_ON_DARK}`}>
            Se connecter
          </Link>
        </div>
        <p className="mt-4 text-sm text-white/70">
          Cartes en français, anglais, japonais et chinois simplifié.
        </p>
      </div>
    </div>
  )
}
