import { useState } from 'react'
import { Pokeball } from '../../../shared/components/Pokeball'
import { cardBack } from '../lib/cardBacks'
import type { Card3DProps, CardRotation } from '../types'

// Une face : coins d'une vraie carte (3 mm sur 63 x 88 mm), cachee quand elle tourne le dos.
const FACE =
  'absolute inset-0 overflow-hidden rounded-[4.76%/3.41%] backface-hidden shadow-[0_24px_60px_-12px_rgb(0_0_0/0.65)]'

// Carte en 3D a deux faces : l'image officielle devant, le dos de sa langue derriere. La rotation
// (glisser, survol, clavier) vient de useCardRotation ; ici, seulement l'affichage. Occupe toute
// la largeur de son parent.
export function Card3D({ card, rotation }: Card3DProps) {
  const [isImageBroken, setIsImageBroken] = useState(false)
  const back = cardBack(card.language)
  const imageUrl = isImageBroken ? null : card.image_url

  return (
    <div
      {...rotation.handlers}
      tabIndex={0}
      role="group"
      aria-label={`${card.name}, ${rotation.isBack ? 'dos' : 'face avant'}. Glisse la carte, ou utilise les flèches gauche et droite, pour la retourner.`}
      className="cursor-grab touch-none rounded-[4.76%/3.41%] outline-none select-none perspective-[1200px] focus-visible:ring-2 focus-visible:ring-(--brand-blue-light) focus-visible:ring-offset-4 focus-visible:ring-offset-(--brand-navy-dark) active:cursor-grabbing"
    >
      {/* Arrivee : la carte tourne un peu en apparaissant. */}
      <div className="animate-[card-enter_0.7s_cubic-bezier(0.2,0.8,0.2,1)_both] transform-3d motion-reduce:animate-none">
        <div
          className="relative aspect-[63/88] transform-3d"
          style={{ transform: rotation.transform, transition: rotation.transition }}
        >
          <div className={`${FACE} ${imageUrl ? '' : 'bg-zinc-200'}`}>
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={card.name}
                draggable={false}
                onError={() => setIsImageBroken(true)}
                className="size-full object-cover"
              />
            ) : (
              <div className="flex size-full flex-col items-center justify-center gap-1 p-4 text-center text-zinc-500">
                <span className="font-semibold text-(--brand-navy-dark)">{card.name}</span>
                <span className="text-sm">Pas d'image</span>
              </div>
            )}
            {imageUrl && <Holo rotation={rotation} />}
          </div>

          <div className={`${FACE} rotate-y-180`}>
            {back ? (
              <img src={back} alt="" draggable={false} className="size-full object-cover" />
            ) : (
              // Dos de secours, sans image de dos dans src/assets/card-backs/.
              <div className="flex size-full items-center justify-center border-[6px] border-(--brand-navy) bg-[radial-gradient(circle_at_50%_40%,var(--brand-blue),var(--brand-navy-dark)_70%)]">
                <Pokeball className="w-1/2" />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// Arc-en-ciel en bandes diagonales, qui glisse avec la lumiere.
const RAINBOW =
  'repeating-linear-gradient(115deg, #ff6b6b 0%, #ffd166 7%, #f7ff7a 14%, #6bffb8 21%, #5ac8ff 28%, #9d7bff 35%, #ff6bd6 42%, #ff6b6b 49%)'

// Paillettes : bruit fractal dont on ne garde que les points les plus clairs, en blanc.
const SPARKLES = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='s'><feTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 16 0 0 0 -10.6'/></filter><rect width='100%' height='100%' filter='url(#s)'/></svg>",
)}")`

// Effet holographique sur la face avant : reflets arc-en-ciel attenues (desatures, peu opaques)
// qui glissent avec la lumiere (souris ou angle de la carte) ; en mouvement, des paillettes qui
// scintillent autour de la lumiere et un reflet blanc dessous. Presque invisible au repos, sans
// jamais gener la lecture du texte.
function Holo({ rotation }: { rotation: CardRotation }) {
  const { light, isLit, lightTransition } = rotation
  const layer = 'pointer-events-none absolute inset-0'

  return (
    <div aria-hidden="true">
      <div
        className={`${layer} mix-blend-overlay`}
        style={{
          backgroundImage: RAINBOW,
          backgroundSize: '300% 300%',
          backgroundPosition: `${light.x}% ${light.y}%`,
          filter: 'saturate(0.7)',
          opacity: isLit ? 0.25 : 0.08,
          transition: lightTransition,
        }}
      />
      <div
        className={`${layer} mix-blend-color-dodge`}
        style={{
          backgroundImage: SPARKLES,
          backgroundPosition: `${(light.x - 50) * 0.6}px ${(light.y - 50) * 0.6}px`,
          // Seulement autour de la lumiere, comme les reflets d'une vraie carte.
          maskImage: `radial-gradient(circle at ${light.x}% ${light.y}%, black, transparent 45%)`,
          opacity: isLit ? 0.7 : 0,
          transition: lightTransition,
        }}
      />
      <div
        className={`${layer} mix-blend-overlay`}
        style={{
          background: `radial-gradient(circle at ${light.x}% ${light.y}%, rgb(255 255 255 / 0.5), transparent 55%)`,
          opacity: isLit ? 1 : 0,
          transition: lightTransition,
        }}
      />
    </div>
  )
}
