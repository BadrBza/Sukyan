import { request } from '../../../shared/lib/apiClient'
import type { AddCardInput, Portfolio, PortfolioCard } from '../types'

// Portfolio du compte connecte : ces routes repondent 401 sans session.

export function getPortfolio(): Promise<Portfolio> {
  return request<Portfolio>('/api/v1/portfolio')
}

export function addCard(input: AddCardInput): Promise<PortfolioCard> {
  return request<PortfolioCard>('/api/v1/portfolio/cards', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

export function removeCard(id: number): Promise<void> {
  return request<void>(`/api/v1/portfolio/cards/${id}`, { method: 'DELETE' })
}
