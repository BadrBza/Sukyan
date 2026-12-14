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
      <CardBackground variant="hero" />
      <div className="w-full max-w-2xl">
        <div className="text-center">
          <h1 className="font-(family-name:--font-display) text-3xl font-extrabold tracking-tight text-balance text-shadow-md sm:text-5xl">
            Comment ça marche ?
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-pretty text-white/85 text-shadow-sm sm:text-lg">
            Trois étapes, et tu connais la valeur de ta collection.
          </p>
        </div>

        {/* DA Pokemon dans les couleurs du site : boites de dialogue des jeux (bord epais, ombre
            pleine) en bleu nuit, une Pokeball qui tombe et tremble (l'une apres l'autre), et la
            fleche qui clignote quand le texte continue. En colonne : elles se lisent dans
            l'ordre. Liste numerotee pour les lecteurs d'ecran : "Etape N" est decoratif. */}
        <ol className="mt-10 flex flex-col gap-5">
          {STEPS.map(({ title, text }, index) => (
            <li
              key={title}
              className="relative flex items-center gap-4 rounded-2xl border-[3px] border-white/85 bg-(--brand-navy-dark)/70 p-4 pr-8 shadow-[0_4px_0_0_rgb(0_0_0/0.45)] backdrop-blur-sm sm:p-5 sm:pr-10"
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
                <h2 className="font-(family-name:--font-display) text-lg font-extrabold">
                  {title}
                </h2>
                <p className="mt-1 text-sm text-pretty text-white/75">{text}</p>
              </div>
              <svg
                viewBox="0 0 10 8"
                aria-hidden="true"
                className="absolute right-3.5 bottom-3 size-2.5 animate-bounce fill-(--brand-blue-light) motion-reduce:animate-none"
              >
                <path d="M0 0h10L5 8z" />
              </svg>
            </li>
          ))}
        </ol>

        <div className="mt-10 flex flex-col items-center gap-4 text-center">
          <Link
            to="/inscription"
            className={`${HERO_BUTTON} bg-(--brand-blue) hover:bg-(--brand-navy)`}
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
