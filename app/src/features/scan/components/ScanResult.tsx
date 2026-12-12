import type { ReactNode } from 'react'
import type { CardCondition, CardReading, ScanOutput, ScanResultProps } from '../types'
import { PriceCard } from './PriceCard'

const TYPE_LABELS: Record<NonNullable<CardReading['card_type']>, string> = {
  pokemon: 'Pokémon',
  dresseur: 'Dresseur',
  energie: 'Énergie',
}

const CONDITION_LABELS: Record<CardCondition, string> = {
  MT: 'Mint',
  NM: 'Near Mint',
  EX: 'Excellent',
  GD: 'Good',
  LP: 'Light Played',
  PL: 'Played',
  PO: 'Poor',
}

// Panneau de droite : vide, en cours d'analyse, en erreur, ou le resultat du scan.
export function ScanResult({ result, isSending, error }: ScanResultProps) {
  return (
    <section className="flex min-h-80 flex-col rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
      {isSending ? (
        <Centered>
          <span className="size-8 animate-spin rounded-full border-2 border-zinc-200 border-t-indigo-600" />
          <p className="font-medium">Analyse de la carte…</p>
          <p className="text-sm text-zinc-500">Lecture de la photo, puis recherche du prix.</p>
        </Centered>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      ) : result ? (
        <Result result={result} />
      ) : (
        <Centered>
          <p className="font-medium">Le résultat apparaîtra ici</p>
          <p className="text-sm text-zinc-500">Choisis une photo, puis lance l'analyse.</p>
        </Centered>
      )}
    </section>
  )
}

function Result({ result }: { result: ScanOutput }) {
  const { reading } = result
  const details = [
    { label: 'Nom', value: reading.name },
    { label: 'Type', value: reading.card_type && TYPE_LABELS[reading.card_type] },
    { label: 'Numéro', value: reading.number },
    { label: 'Extension', value: reading.set_code },
    {
      label: 'État estimé',
      value: `${reading.condition} · ${CONDITION_LABELS[reading.condition]}`,
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      <PriceCard card={result.card} />
      <div>
        <p className="text-xs font-medium tracking-wide text-zinc-400 uppercase">Lu sur la carte</p>
        <dl className="mt-2 grid grid-cols-2 gap-3">
          {details.map(({ label, value }) => (
            <div key={label} className="rounded-xl bg-zinc-50 px-4 py-3 first:col-span-2">
              <dt className="text-xs text-zinc-500">{label}</dt>
              <dd className="mt-0.5 font-medium">{value ?? '—'}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div>
        <p className="text-xs font-medium tracking-wide text-zinc-400 uppercase">Détails</p>
        <p className="mt-2 leading-relaxed whitespace-pre-wrap text-zinc-700">{result.answer}</p>
      </div>
    </div>
  )
}

function Centered({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center">
      {children}
    </div>
  )
}
