import { SHOWCASE_CARDS, type ShowcaseCard } from '../cards'

// Une rangee par entree : decalage dans la liste (part de la liste, de 0 a 1 : les rangees
// montrent des cartes differentes), duree d'un tour, sens du defilement. Defilement lent, pour
// ne pas fatiguer les yeux. 5 rangees pour couvrir aussi les ecrans hauts (mobile) ; celles qui
// depassent sont coupees.
const ROWS = [
  { offset: 0.2, duration: '180s', reverse: true },
  { offset: 0, duration: '120s', reverse: false },
  { offset: 0.4, duration: '160s', reverse: true },
  { offset: 0.8, duration: '140s', reverse: false },
  { offset: 0.6, duration: '150s', reverse: true },
]

const VARIANTS = {
  // Accueil : cartes bien visibles, sous un voile bleu nuit qui rend le texte blanc lisible.
  hero: { layer: '', card: 'h-44 sm:h-60', veil: 'bg-(--brand-navy-dark)/75' },
  // Pages des comptes (scan, tableau de bord, portfolio) : cartes tres discretes derriere les
  // cadres blancs.
  subtle: {
    layer: 'opacity-[0.12] blur-[1px]',
    card: 'h-40 sm:h-52',
    veil: '',
  },
}

export interface CardBackgroundProps {
  variant: keyof typeof VARIANTS
}

// Fond anime : des rangees inclinees de cartes Pokemon qui defilent en boucle.
// Decoratif (cache aux lecteurs d'ecran, ne capte pas les clics), immobile si le systeme
// demande moins d'animations.
export function CardBackground({ variant }: CardBackgroundProps) {
  if (SHOWCASE_CARDS.length === 0) return null
  const style = VARIANTS[variant]

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className={`absolute inset-0 ${style.layer}`}>
        <div className="absolute top-1/2 -left-1/4 flex w-[150%] -translate-y-1/2 -rotate-8 flex-col gap-6">
          {ROWS.map((row) => (
            <div
              key={row.offset}
              className="flex w-max gap-6 animate-[marquee_60s_linear_infinite] motion-reduce:animate-none"
              style={{
                animationDuration: row.duration,
                animationDirection: row.reverse ? 'reverse' : 'normal',
              }}
            >
              {/* La liste deux fois : quand la 1re moitie est sortie, la boucle repart sans saut. */}
              {[...rotate(SHOWCASE_CARDS, row.offset), ...rotate(SHOWCASE_CARDS, row.offset)].map(
                (card, index) => (
                  <img
                    key={index}
                    src={card.src}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    className={`${style.card} w-auto rounded-xl shadow-lg`}
                  />
                ),
              )}
            </div>
          ))}
        </div>
      </div>
      {style.veil && <div className={`absolute inset-0 ${style.veil}`} />}
    </div>
  )
}

// La liste qui commence a `offset` (part de la liste, de 0 a 1) et reprend au debut.
function rotate(cards: ShowcaseCard[], offset: number): ShowcaseCard[] {
  const start = Math.floor(offset * cards.length)
  return [...cards.slice(start), ...cards.slice(0, start)]
}
