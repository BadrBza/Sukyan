// Filtre par tranche de prix et tri des cartes de la page portfolio (PortfolioFilters), faits
// par le front sur la liste de GET /api/v1/portfolio. Fonctions pures.
import type { CardSort, PortfolioCard, PriceRange, PriceRangeId } from '../types'

// Les tranches du filtre. Une carte sans prix n'apparait que dans "Tous".
export const PRICE_RANGES: PriceRange[] = [
  { id: 'all', label: 'Tous', min: 0, max: Infinity },
  { id: 'under-10', label: 'Moins de 10 €', min: 0, max: 10 },
  { id: '10-50', label: '10 à 50 €', min: 10, max: 50 },
  { id: '50-200', label: '50 à 200 €', min: 50, max: 200 },
  { id: 'over-200', label: 'Plus de 200 €', min: 200, max: Infinity },
]

export const CARD_SORTS: { id: CardSort; label: string }[] = [
  { id: 'recent', label: 'Plus récentes' },
  { id: 'price-desc', label: 'Prix décroissant' },
  { id: 'price-asc', label: 'Prix croissant' },
]

// Les cartes de la tranche (toutes pour "Tous").
export function filterByPrice(cards: PortfolioCard[], rangeId: PriceRangeId): PortfolioCard[] {
  if (rangeId === 'all') return cards
  return cards.filter((card) => isInRange(card, rangeId))
}

// Nombre de cartes de chaque tranche, pour les boutons du filtre.
export function countByRange(cards: PortfolioCard[]): Record<PriceRangeId, number> {
  return Object.fromEntries(
    PRICE_RANGES.map((range) => [range.id, filterByPrice(cards, range.id).length]),
  ) as Record<PriceRangeId, number>
}

// "recent" garde l'ordre de l'API (la plus recente d'abord). Les tris par prix mettent les
// cartes sans prix a la fin.
export function sortCards(cards: PortfolioCard[], sort: CardSort): PortfolioCard[] {
  if (sort === 'recent') return cards
  const direction = sort === 'price-asc' ? 1 : -1
  return [...cards].sort((a, b) => {
    if (a.estimated_price == null || b.estimated_price == null) {
      return (a.estimated_price == null ? 1 : 0) - (b.estimated_price == null ? 1 : 0)
    }
    return (a.estimated_price - b.estimated_price) * direction
  })
}

function isInRange(card: PortfolioCard, rangeId: PriceRangeId): boolean {
  const range = PRICE_RANGES.find((candidate) => candidate.id === rangeId)
  const price = card.estimated_price
  return range != null && price != null && price >= range.min && price < range.max
}
