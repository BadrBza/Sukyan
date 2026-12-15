import { Link, Navigate } from 'react-router'
import { useAuth } from '../../features/auth/hooks/useAuth'
import { CardBackground } from '../../features/showcase/components/CardBackground'
import { Pokeball } from '../../shared/components/Pokeball'
import { HERO_BUTTON } from '../../shared/ui/styles'

// Ce que fait Sukyan, en trois etapes.
const STEPS = [
  {
    title: 'Scanne ta carte',
    text: 'Une photo suffit : son nom, son numéro, sa langue et son état sont lus pour toi.',
  },
  {
    title: 'Découvre son prix',
    text: "Le prix du marché, et une estimation selon l'état de ta carte.",
  },
  {
    title: 'Suis ta collection',
    text: 'Ajoute tes cartes à ton portfolio et regarde sa valeur évoluer.',
  },
]

// Page "Commencer" (bouton de l'accueil) : les trois etapes de l'application, puis l'invitation
// a creer un compte. Pour les visiteurs : un compte connecte retourne a l'accueil. Meme fond que
// l'accueil (cartes sous un voile bleu nuit, texte blanc).
export function GetStartedPage() {
  const { user } = useAuth()
  if (user) return <Navigate to="/" replace />

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-white sm:py-16">
      <CardBackground />
      <div className="w-full max-w-2xl">
        <div className="text-center">
          <h1 className="font-(family-name:--font-display) text-3xl font-bold tracking-tight text-balance text-shadow-md sm:text-5xl">
            Comment ça marche ?
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-pretty text-white/85 text-shadow-sm sm:text-lg">
            Trois étapes, et tu connais la valeur de ta collection.
          </p>
        </div>

        {/* Paves epures (verre depoli bleu nuit, sans contour) ; touche Pokemon : une Pokeball
            qui tombe et tremble, l'une apres l'autre. En colonne : elles se lisent dans l'ordre.
            Liste numerotee pour les lecteurs d'ecran : "Etape N" est decoratif. */}
        <ol className="mt-10 flex flex-col gap-3 sm:gap-4">
          {STEPS.map(({ title, text }, index) => (
            <li
              key={title}
              className="flex items-center gap-4 rounded-3xl bg-white/10 p-4 backdrop-blur-md sm:p-5"
            >
              <span
                className="shrink-0 origin-bottom animate-[pokeball-catch_1.4s_ease-in-out_both] motion-reduce:animate-none"
                style={{ animationDelay: `${200 + index * 300}ms` }}
              >
                <Pokeball className="size-11 sm:size-12" />
              </span>
              <div className="min-w-0">
                <p
                  aria-hidden="true"
                  className="text-xs font-bold tracking-wider text-(--brand-blue-light) uppercase"
                >
                  Étape {index + 1}
                </p>
                <h2 className="font-(family-name:--font-display) text-lg font-bold tracking-tight">
                  {title}
                </h2>
                <p className="mt-1 text-sm text-pretty text-white/75">{text}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-10 flex flex-col items-center gap-4 text-center">
          <Link
            to="/inscription"
            className={`${HERO_BUTTON} w-full bg-(--brand-blue) text-white hover:bg-(--brand-blue-hover) sm:w-auto`}
          >
            Créer un compte
          </Link>
          <p className="text-sm text-white/75">
            Déjà un compte ?{' '}
            <Link
              to="/connexion"
              className="font-semibold text-(--brand-blue-light) hover:underline"
            >
              Se connecter
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
