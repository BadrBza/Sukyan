import type { PriceCardProps } from '../types'

// Le prix, donnee principale du scan : en grand, en tete du resultat.
export function PriceCard({ card }: PriceCardProps) {
  const price = card?.price
  if (!card || price?.estimated_for_condition == null) {
    return (
      <div className="rounded-xl bg-zinc-50 p-5 ring-1 ring-zinc-200 ring-inset sm:p-6">
        <p className="text-sm text-zinc-500">Prix</p>
        <p className="mt-1 text-xl font-semibold">Prix introuvable</p>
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
      <div className="rounded-xl bg-(--brand-navy-dark) p-5 text-white sm:p-6">
        <p className="text-sm text-white/60">Prix estimé · état {price.condition}</p>
        <p className="mt-1 text-4xl font-semibold tracking-tight tabular-nums sm:text-5xl">
          {format(price.estimated_for_condition)}
        </p>
        <p className="mt-2 text-sm text-white/80">
          {card.name} · {card.set_name} · {card.number}
        </p>
        {/* Sous 360 px de large, les trois prix passent en liste pour ne pas se toucher. */}
        <dl className="mt-5 grid grid-cols-1 gap-2 border-t border-white/15 pt-4 min-[360px]:grid-cols-3 sm:gap-3">
          {marketPrices.map(({ label, value }) => (
            <div key={label} className="flex items-baseline justify-between min-[360px]:block">
              <dt className="text-xs whitespace-nowrap text-white/60">{label}</dt>
              <dd className="mt-0.5 text-sm font-medium tabular-nums sm:text-base">
                {format(value)}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <p className="mt-2 text-xs text-zinc-500">
        Guide des prix Cardmarket
        {price.updated && `, mis à jour le ${new Date(price.updated).toLocaleDateString('fr-FR')}`}.
        Prix estimé = tendance × coefficient selon l'état.
      </p>
    </div>
  )
}
