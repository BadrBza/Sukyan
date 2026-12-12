import { useEffect, useRef } from 'react'
import { PANEL } from '../styles'
import type { ScanResultProps } from '../types'
import { PriceCard } from './PriceCard'

// Sous ce point de rupture (lg), le resultat est sous le formulaire : on defile jusqu'a lui.
const STACKED_LAYOUT = '(max-width: 1023px)'

// Carte de resultat : affichee seulement quand un scan a abouti. Elle ne montre que le prix.
export function ScanResult({ result }: ScanResultProps) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!window.matchMedia(STACKED_LAYOUT).matches) return
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ref.current?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
  }, [result])

  return (
    <section
      ref={ref}
      aria-label="Résultat du scan"
      className={`scroll-mt-24 animate-[rise_0.4s_ease-out] motion-reduce:animate-none ${PANEL}`}
    >
      <PriceCard card={result.card} />
    </section>
  )
}
