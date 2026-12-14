// Prix a la francaise ("240,33 €") ; un tiret si le prix est inconnu.
export function formatPrice(value: number | null, currency = 'EUR'): string {
  if (value == null) return '—'
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency }).format(value)
}

// Arrondi au centime (les sommes de prix en float trainent des decimales : 0.1 + 0.2).
export function roundCents(value: number): number {
  return Math.round(value * 100) / 100
}
