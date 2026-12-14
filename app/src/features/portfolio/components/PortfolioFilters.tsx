import { CARD_SORTS, PRICE_RANGES } from '../lib/filters'
import type { CardSort, PortfolioFiltersProps } from '../types'

// Filtre par tranche de prix (boutons, qui defilent de cote sur mobile) et tri des cartes, sur
// une rangee au-dessus de la grille du portfolio.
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
              className={`inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-sm font-medium whitespace-nowrap ring-1 transition ring-inset ${
                isActive
                  ? 'bg-(--brand-navy) text-white ring-(--brand-navy)'
                  : 'bg-white text-zinc-700 ring-zinc-300 hover:bg-zinc-50'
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
          className="h-9 cursor-pointer rounded-full bg-white px-3 text-sm text-(--brand-navy) ring-1 ring-zinc-300 outline-none ring-inset focus:ring-2 focus:ring-(--brand-blue)"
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
