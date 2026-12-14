import { formatPrice } from '../../../shared/lib/price'
import type { TotalValueCardProps } from '../types'

// Valeur totale de la collection, en tres grand : le chiffre que l'on vient chercher. Sur le
// portfolio et sur le tableau de bord de l'accueil.
export function TotalValueCard({ total, count, children }: TotalValueCardProps) {
  return (
    <section
      aria-label="Valeur de ta collection"
      className="flex flex-col gap-5 rounded-2xl bg-(--brand-navy-dark) p-5 text-white shadow-sm sm:flex-row sm:items-end sm:justify-between sm:p-7"
    >
      <div className="min-w-0">
        <p className="text-sm text-white/70">Valeur estimée de ta collection</p>
        {/* Police du texte (Inter), chiffres proportionnels : un nombre seul, pas une colonne. */}
        <p className="mt-1 text-5xl font-semibold tracking-tight break-words sm:text-6xl">
          {formatPrice(total)}
        </p>
        <p className="mt-3 text-sm text-white/70">
          {count} carte{count > 1 ? 's' : ''}
        </p>
      </div>
      {children}
    </section>
  )
}
