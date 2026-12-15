import { CARD_SORTS, PRICE_RANGES } from '../lib/filters'
import type { CardSort, PortfolioFiltersProps } from '../types'

// Filtre par tranche de prix (pastilles sans contour, qui defilent de cote sur mobile) et tri
// des cartes, sur une rangee au-dessus de la grille du portfolio. 44 px de haut sur mobile
// (zones tactiles), 36 px a partir de sm.
export function PortfolioFilters({
  range,
  onRangeChange,
  sort,
  onSortChange,
  counts,
  shown,
}: PortfolioFiltersProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      {/* Sur mobile, la rangee deborde jusqu'aux bords de l'ecran et defile de cote. */}
      <div
        role="group"
        aria-label="Filtrer par prix"
        className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0"
      >
        {PRICE_RANGES.map(({ id, label }) => {
          const isActive = id === range
          return (
            <button
              key={id}
              type="button"
              aria-pressed={isActive}
              onClick={() => onRangeChange(id)}
              className={`inline-flex h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-4 text-sm font-medium whitespace-nowrap transition active:scale-[0.97] sm:h-9 ${
                isActive
                  ? 'bg-(--brand-navy-dark) text-white'
                  : 'bg-white text-zinc-700 hover:bg-white/70'
              }`}
            >
              {label}
              <span className={`tabular-nums ${isActive ? 'text-white/70' : 'text-zinc-400'}`}>
                {counts[id]}
              </span>
            </button>
          )
        })}
      </div>

      <div className="flex shrink-0 items-center justify-between gap-3">
        <p aria-live="polite" className="text-sm text-zinc-500">
          {shown} carte{shown > 1 ? 's' : ''} affichée{shown > 1 ? 's' : ''}
        </p>
        <label className="sr-only" htmlFor="portfolio-sort">
          Trier les cartes
        </label>
        <select
          id="portfolio-sort"
          value={sort}
          onChange={(event) => onSortChange(event.target.value as CardSort)}
          className="h-11 cursor-pointer rounded-full bg-white px-4 text-base text-(--brand-navy-dark) outline-none focus:ring-2 focus:ring-(--brand-blue) sm:h-9 sm:text-sm"
        >
          {CARD_SORTS.map(({ id, label }) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}
