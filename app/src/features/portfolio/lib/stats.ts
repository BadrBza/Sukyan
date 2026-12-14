// Statistiques du tableau de bord (DashboardPage), calculees par le front a partir de
// GET /api/v1/portfolio : classement et courbe de croissance. Fonctions pures.
import { roundCents } from '../../../shared/lib/price'
import type { GrowthPoint, PortfolioCard } from '../types'
import { sortCards } from './filters'

// Les cartes les plus cheres (celles sans prix sont ignorees).
export function topCards(cards: PortfolioCard[], count: number): PortfolioCard[] {
  return sortCards(
    cards.filter((card) => card.estimated_price != null),
    'price-desc',
  ).slice(0, count)
}

// Valeur cumulee de la collection, un point par jour d'ajout (heure locale), du plus ancien au
// plus recent. Ne connait que les cartes encore la : une carte retiree disparait de l'historique.
export function growthSeries(cards: PortfolioCard[]): GrowthPoint[] {
  const days = new Map<number, { added: number; addedValue: number }>()
  for (const card of cards) {
    const day = startOfDay(new Date(card.added_at)).getTime()
    const entry = days.get(day) ?? { added: 0, addedValue: 0 }
    entry.added += 1
    entry.addedValue += card.estimated_price ?? 0
    days.set(day, entry)
  }

  let value = 0
  return [...days.entries()]
    .sort(([a], [b]) => a - b)
    .map(([day, { added, addedValue }]) => {
      value += addedValue
      return {
        date: new Date(day),
        value: roundCents(value),
        added,
        addedValue: roundCents(addedValue),
      }
    })
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}
