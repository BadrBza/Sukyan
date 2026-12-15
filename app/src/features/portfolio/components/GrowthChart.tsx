import {
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type RefObject,
} from 'react'
import { formatPrice } from '../../../shared/lib/price'
import { CARD } from '../../../shared/ui/styles'
import type { GrowthChartProps, GrowthPoint } from '../types'

const HEIGHT = 220 // hauteur du graphique, en px ; la largeur suit celle de l'ecran
const MARGIN = { top: 28, right: 12, bottom: 28 } // la marge gauche depend des montants affiches

// Couleurs : la courbe dans le bleu de la marque, le reste en gris discret.
const LINE = 'var(--brand-blue)'
const GRID = '#e4e4e7' // zinc-200
const AXIS_TEXT = '#71717a' // zinc-500

const DAY = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' })
const DAY_WITH_YEAR = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})
const FULL_DAY = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

// Croissance de la collection : valeur cumulee des cartes, jour d'ajout par jour d'ajout. Avec
// un seul jour, pas de courbe (un message a la place). Les donnees restent lisibles en tableau.
export function GrowthChart({ points }: GrowthChartProps) {
  return (
    <section className={CARD} aria-labelledby="growth-title">
      <h2
        id="growth-title"
        className="font-(family-name:--font-display) text-xl font-bold tracking-tight"
      >
        Croissance de ta collection
      </h2>

      {points.length < 2 ? (
        <p className="mt-6 rounded-2xl bg-(--surface) p-6 text-center text-sm text-zinc-600">
          La courbe apparaîtra quand tu auras ajouté des cartes sur plusieurs jours.
        </p>
      ) : (
        <Chart points={points} />
      )}

      {points.length > 0 && <DataTable points={points} />}
    </section>
  )
}

// La courbe en escalier : la valeur ne change que les jours d'ajout. Survol a la souris ou au
// doigt, ou fleches gauche et droite au clavier : une bulle donne le jour le plus proche.
function Chart({ points }: GrowthChartProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const width = useWidth(containerRef)
  const [active, setActive] = useState<number | null>(null)

  const last = points[points.length - 1]
  const { max, ticks, format } = valueScale(last.value)
  const left = Math.max(...ticks.map((tick) => format(tick).length)) * 7 + 12
  const plot = {
    left,
    right: width - MARGIN.right,
    top: MARGIN.top,
    bottom: HEIGHT - MARGIN.bottom,
  }
  const start = points[0].date.getTime()
  const span = last.date.getTime() - start
  const x = (date: Date) => plot.left + ((date.getTime() - start) / span) * (plot.right - plot.left)
  const y = (value: number) => plot.bottom - (value / max) * (plot.bottom - plot.top)
  const coords = points.map((point) => ({ x: x(point.date), y: y(point.value) }))
  const end = coords[coords.length - 1]

  const line = coords
    .map((coord, index) => (index === 0 ? `M${coord.x},${coord.y}` : `H${coord.x}V${coord.y}`))
    .join('')
  const area = `${line}V${plot.bottom}H${coords[0].x}Z`
  const dateFormat = isSameYear(points[0].date, last.date) ? DAY : DAY_WITH_YEAR

  function selectNearest(event: PointerEvent<SVGSVGElement>) {
    const pointerX = event.clientX - event.currentTarget.getBoundingClientRect().left
    let nearest = 0
    coords.forEach((coord, index) => {
      if (Math.abs(coord.x - pointerX) < Math.abs(coords[nearest].x - pointerX)) nearest = index
    })
    setActive(nearest)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const current = active ?? points.length - 1
    const moves: Record<string, number> = {
      ArrowLeft: Math.max(current - 1, 0),
      ArrowRight: Math.min(current + 1, points.length - 1),
      Home: 0,
      End: points.length - 1,
    }
    if (!(event.key in moves)) return
    event.preventDefault()
    setActive(moves[event.key])
  }

  const activePoint = active === null ? null : points[active]
  const activeCoord = active === null ? null : coords[active]

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      role="group"
      aria-label={`Courbe de la valeur de ta collection, du ${FULL_DAY.format(points[0].date)} au ${FULL_DAY.format(last.date)}. Flèches gauche et droite pour parcourir les jours.`}
      onKeyDown={handleKeyDown}
      onFocus={() => setActive((current) => current ?? points.length - 1)}
      onBlur={() => setActive(null)}
      className="relative mt-4 h-[220px] rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-(--brand-blue) focus-visible:ring-offset-4"
    >
      {width > 0 && (
        <svg
          width={width}
          height={HEIGHT}
          viewBox={`0 0 ${width} ${HEIGHT}`}
          aria-hidden="true"
          // Le doigt qui glisse de cote parcourt la courbe ; de haut en bas, la page defile.
          className="touch-pan-y select-none"
          onPointerDown={selectNearest}
          onPointerMove={selectNearest}
          onPointerLeave={(event) => event.pointerType === 'mouse' && setActive(null)}
        >
          {ticks.map((tick) => (
            <g key={tick}>
              <line
                x1={plot.left}
                x2={plot.right}
                y1={y(tick)}
                y2={y(tick)}
                stroke={GRID}
                shapeRendering="crispEdges"
              />
              <text
                x={plot.left - 8}
                y={y(tick)}
                textAnchor="end"
                dominantBaseline="middle"
                fontSize="12"
                fill={AXIS_TEXT}
              >
                {format(tick)}
              </text>
            </g>
          ))}
          <text x={plot.left} y={HEIGHT - 6} fontSize="12" fill={AXIS_TEXT}>
            {dateFormat.format(points[0].date)}
          </text>
          <text x={plot.right} y={HEIGHT - 6} textAnchor="end" fontSize="12" fill={AXIS_TEXT}>
            {dateFormat.format(last.date)}
          </text>

          <path d={area} fill={LINE} fillOpacity="0.1" />
          <path d={line} fill="none" stroke={LINE} strokeWidth="2" strokeLinejoin="round" />

          {activeCoord ? (
            <>
              <line
                x1={activeCoord.x}
                x2={activeCoord.x}
                y1={plot.top}
                y2={plot.bottom}
                stroke="#a1a1aa"
                shapeRendering="crispEdges"
              />
              <Dot x={activeCoord.x} y={activeCoord.y} />
            </>
          ) : (
            <>
              <Dot x={end.x} y={end.y} />
              {/* Valeur finale a cote du point de fin, dans la couleur du texte. */}
              <text
                x={end.x - 10}
                y={end.y - 12}
                textAnchor="end"
                fontSize="13"
                fontWeight="600"
                fill="var(--brand-navy)"
              >
                {formatPrice(last.value)}
              </text>
            </>
          )}
          {/* Zone de survol : tout le graphique, bien plus large que la courbe. */}
          <rect width={width} height={HEIGHT} fill="transparent" />
        </svg>
      )}

      {activePoint && activeCoord && (
        <Tooltip point={activePoint} x={activeCoord.x} toLeft={activeCoord.x > width / 2} />
      )}
      <p className="sr-only" aria-live="polite">
        {activePoint && describe(activePoint)}
      </p>
    </div>
  )
}

// Point de la courbe : 10 px, avec un anneau blanc qui le detache du trait.
function Dot({ x, y }: { x: number; y: number }) {
  return <circle cx={x} cy={y} r="5" fill={LINE} stroke="white" strokeWidth="2" />
}

// Bulle du jour survole, a cote de la ligne verticale (du cote ou il reste de la place).
function Tooltip({ point, x, toLeft }: { point: GrowthPoint; x: number; toLeft: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute rounded-xl bg-white px-3 py-2 text-xs whitespace-nowrap shadow-[0_8px_30px_rgb(0_0_0/0.12)]"
      style={{
        top: MARGIN.top - 8,
        left: toLeft ? x - 10 : x + 10,
        transform: toLeft ? 'translateX(-100%)' : undefined,
      }}
    >
      <p className="text-zinc-500">{FULL_DAY.format(point.date)}</p>
      <p className="mt-0.5 text-sm font-semibold text-(--brand-navy-dark) tabular-nums">
        {formatPrice(point.value)}
      </p>
      <p className="mt-0.5 text-zinc-500 tabular-nums">{addedLabel(point)}</p>
    </div>
  )
}

// Les memes donnees en tableau, pour qui ne lit pas la courbe.
function DataTable({ points }: GrowthChartProps) {
  return (
    <details className="mt-4 text-sm">
      <summary className="cursor-pointer text-zinc-500 transition hover:text-(--brand-navy-dark)">
        Voir les données
      </summary>
      <div className="mt-2 max-h-64 overflow-y-auto">
        <table className="w-full text-left tabular-nums">
          <thead className="text-xs text-zinc-500">
            <tr>
              <th scope="col" className="py-1.5 font-medium">
                Jour
              </th>
              <th scope="col" className="py-1.5 font-medium">
                Ajouts
              </th>
              <th scope="col" className="py-1.5 text-right font-medium">
                Valeur
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {[...points].reverse().map((point) => (
              <tr key={point.date.getTime()}>
                <td className="py-1.5">{DAY_WITH_YEAR.format(point.date)}</td>
                <td className="py-1.5 text-zinc-500">{addedLabel(point)}</td>
                <td className="py-1.5 text-right font-medium">{formatPrice(point.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  )
}

// Largeur de l'element, suivie quand l'ecran change de taille.
function useWidth(ref: RefObject<HTMLElement | null>): number {
  const [width, setWidth] = useState(0)
  useLayoutEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref])
  return width
}

// Echelle des montants : de 0 a un maximum rond, 3 ou 4 graduations (pas de 1, 2 ou 5 x 10^n).
function valueScale(maxValue: number) {
  const rough = Math.max(maxValue, 1) / 3
  const magnitude = 10 ** Math.floor(Math.log10(rough))
  const step = [1, 2, 5, 10].map((factor) => factor * magnitude).find((s) => s >= rough) ?? rough
  const count = Math.max(Math.ceil(maxValue / step), 1)
  const euros = new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: step < 1 ? 2 : 0,
  })
  return {
    max: count * step,
    ticks: Array.from({ length: count + 1 }, (_, index) => index * step),
    format: (value: number) => euros.format(value),
  }
}

function addedLabel(point: GrowthPoint): string {
  const cards = `+${point.added} carte${point.added > 1 ? 's' : ''}`
  return `${cards} · +${formatPrice(point.addedValue)}`
}

function describe(point: GrowthPoint): string {
  return `${FULL_DAY.format(point.date)} : ${formatPrice(point.value)}, ${addedLabel(point)}`
}

function isSameYear(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear()
}
