import type { PriceCardProps } from '../types'

// Le prix, donnee principale du scan : en grand, en tete du resultat.
export function PriceCard({ card }: PriceCardProps) {
  const price = card?.price
  if (!card || price?.estimated_for_condition == null) {
    return (
      <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-6">
        <p className="text-sm text-zinc-500">Prix</p>
        <p className="mt-1 text-2xl font-semibold tracking-tight">Prix introuvable</p>
        <p className="mt-1 text-sm text-zinc-500">
          {card
            ? `Pas de prix Cardmarket pour ${card.name} (${card.set_name}).`
            : "La carte n'a pas été trouvée dans le guide des prix."}
        </p>
      </div>
    )
  }

  const format = (value: number | null) =>
    value == null
      ? '—'
      : new Intl.NumberFormat('fr-FR', { style: 'currency', currency: price.currency }).format(
          value,
        )
  const marketPrices = [
    { label: 'Tendance', value: price.trend },
    { label: 'Moy. 30 j', value: price.average_30_days },
    { label: 'Plus bas', value: price.low },
  ]

  return (
    <div>
      <div className="rounded-2xl bg-indigo-600 p-6 text-white shadow-sm">
        <p className="text-sm text-indigo-100">Prix estimé · état {price.condition}</p>
        <p className="mt-1 text-5xl font-semibold tracking-tight tabular-nums">
          {format(price.estimated_for_condition)}
        </p>
        <p className="mt-2 text-sm text-indigo-100">
          {card.name} · {card.set_name} · {card.number}
        </p>
        <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-white/20 pt-4">
          {marketPrices.map(({ label, value }) => (
            <div key={label}>
              <dt className="text-xs whitespace-nowrap text-indigo-200">{label}</dt>
              <dd className="mt-0.5 font-medium tabular-nums">{format(value)}</dd>
            </div>
          ))}
        </dl>
      </div>
      <p className="mt-2 text-xs text-zinc-400">
        Guide des prix Cardmarket
        {price.updated && `, mis à jour le ${new Date(price.updated).toLocaleDateString('fr-FR')}`}.
        Prix estimé = tendance × coefficient selon l'état.
      </p>
    </div>
  )
}
