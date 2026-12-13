import { Link } from 'react-router'
import { useAuth } from '../../features/auth/hooks/useAuth'
import { CardBackground } from '../../features/showcase/components/CardBackground'

// Page d'accueil : titre et bouton vers le scan, en blanc sur le fond anime de cartes (assombri
// par un voile bleu nuit pour que le texte reste lisible). Sans connexion : liens vers la
// connexion et l'inscription.
export function LandingPage() {
  const { isAnonymous: showAuthLinks } = useAuth()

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
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            to="/scan"
            className="inline-flex h-12 items-center justify-center rounded-xl bg-(--brand-blue) px-6 font-semibold transition hover:bg-(--brand-navy)"
          >
            Scanner une carte
          </Link>
          {showAuthLinks && (
            <Link
              to="/connexion"
              className="inline-flex h-12 items-center justify-center rounded-xl px-6 font-semibold ring-1 ring-white/50 transition ring-inset hover:bg-white/10"
            >
              Se connecter
            </Link>
          )}
        </div>
        {showAuthLinks && (
          <p className="mt-4 text-sm text-white/80">
            Pas encore de compte ?{' '}
            <Link
              to="/inscription"
              className="font-semibold text-white underline underline-offset-2"
            >
              Créer un compte
            </Link>
          </p>
        )}
      </div>
    </div>
  )
}
