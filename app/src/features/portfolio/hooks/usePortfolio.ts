import { useEffect, useState } from 'react'
import { roundCents } from '../../../shared/lib/price'
import { getPortfolio, removeCard } from '../api/portfolio'
import type { Portfolio } from '../types'

// Portfolio du compte connecte : charge au montage. remove retire une carte de la liste (et du
// total) une fois que le backend a confirme ; s'il echoue, l'erreur remonte a l'appelant.
export function usePortfolio() {
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let isActive = true // la page a pu etre quittee avant la reponse
    getPortfolio()
      .then((loaded) => {
        if (isActive) setPortfolio(loaded)
      })
      .catch((err: unknown) => {
        if (isActive) setError(err instanceof Error ? err.message : 'Erreur inconnue')
      })
    return () => {
      isActive = false
    }
  }, [])

  async function remove(id: number) {
    await removeCard(id)
    setPortfolio((current) => current && withoutCard(current, id))
  }

  return { portfolio, error, isLoading: portfolio === null && error === null, remove }
}

function withoutCard(portfolio: Portfolio, id: number): Portfolio {
  const removed = portfolio.cards.find((card) => card.id === id)
  const total = portfolio.total_value - (removed?.estimated_price ?? 0)
  return {
    cards: portfolio.cards.filter((card) => card.id !== id),
    total_value: roundCents(total),
  }
}
