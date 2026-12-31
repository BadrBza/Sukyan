// Miroir de engine/src/app/schemas/portfolio/ : a mettre a jour si un schema Python change.
import type { KeyboardEventHandler, PointerEventHandler, ReactNode } from 'react'
import type { CardCondition, CardInfo, CardLanguage } from '../../shared/types/card'

// Corps de POST /api/v1/portfolio/cards (PortfolioCardCreate) : de quoi retrouver la carte.
// Le backend relit ses infos et son prix sur Valo.Data.
export interface AddCardInput {
  card_id: string // CardInfo.id
  language: CardLanguage
  condition: CardCondition
}

// Carte du portfolio (PortfolioCardRead) : infos et prix du jour de l'ajout.
export interface PortfolioCard {
  id: number // identifiant de l'entree, sert a la retirer
  card_id: string // identifiant Valo.Data (ancien id TCGdex pour les premieres cartes)
  language: CardLanguage
  name: string
  set_name: string
  number: string
  image_url: string | null
  condition: CardCondition
  price_trend: number | null // prix tendance Cardmarket le jour de l'ajout
  estimated_price: number | null // tendance x coefficient de l'etat, le jour de l'ajout
  added_at: string
}

// Reponse de GET /api/v1/portfolio (PortfolioRead).
export interface Portfolio {
  cards: PortfolioCard[] // la plus recemment ajoutee d'abord
  total_value: number // somme des prix estimes connus, en euros
}

// Calculs faits par le front (lib/stats.ts, lib/filters.ts).

// Un jour ou des cartes ont ete ajoutees, a l'heure locale.
export interface GrowthPoint {
  date: Date // minuit, heure locale
  value: number // valeur cumulee des cartes ajoutees jusqu'a ce jour inclus, en euros
  added: number // cartes ajoutees ce jour-la
  addedValue: number // leur valeur, en euros
}

export type PriceRangeId = 'all' | 'under-10' | '10-50' | '50-200' | 'over-200'

// Tranche de prix du filtre : [min, max[ en euros.
export interface PriceRange {
  id: PriceRangeId
  label: string
  min: number
  max: number
}

export type CardSort = 'recent' | 'price-desc' | 'price-asc'

// Props des composants de la feature.

export interface AddToPortfolioProps {
  card: CardInfo // carte trouvee par le scan
}

export interface PortfolioCardItemProps {
  card: PortfolioCard
  onPreview: (card: PortfolioCard) => void // ouvre l'apercu 3D
}

export interface CardPreviewProps {
  card: PortfolioCard
  onClose: () => void // fenetre fermee (Echap, bouton, clic a cote)
  onRemove: (id: number) => Promise<void> // leve une erreur si le retrait echoue
}

// Etat de la carte 3D (hooks/useCardRotation.ts), affiche par Card3D.
export interface CardRotation {
  transform: string // style CSS de la carte
  transition: string
  light: { x: number; y: number } // point de lumiere (holo, reflet), en % de la carte
  isLit: boolean // carte survolee ou tenue : holo et reflet plus marques
  lightTransition: string // transition du holo et du reflet
  isBack: boolean // le dos est visible (au repos)
  flip: () => void
  handlers: {
    onPointerDown: PointerEventHandler<HTMLDivElement>
    onPointerMove: PointerEventHandler<HTMLDivElement>
    onPointerUp: PointerEventHandler<HTMLDivElement>
    onPointerCancel: PointerEventHandler<HTMLDivElement>
    onPointerLeave: PointerEventHandler<HTMLDivElement>
    onKeyDown: KeyboardEventHandler<HTMLDivElement>
  }
}

export interface Card3DProps {
  card: PortfolioCard
  rotation: CardRotation
}

export interface CardCaptionProps {
  card: PortfolioCard
  className?: string // place dans le parent et taille du nom
}

export interface CardImageProps {
  card: PortfolioCard
  className?: string // taille du cadre ; il garde le format d'une carte
}

export interface TotalValueCardProps {
  total: number
  count: number
  children?: ReactNode // action affichee a droite (bureau) ou dessous (mobile)
}

export interface PortfolioFiltersProps {
  range: PriceRangeId
  onRangeChange: (range: PriceRangeId) => void
  sort: CardSort
  onSortChange: (sort: CardSort) => void
  counts: Record<PriceRangeId, number> // nombre de cartes par tranche
  shown: number // cartes affichees apres le filtre
}

export interface GrowthChartProps {
  points: GrowthPoint[]
}

export interface TopCardsProps {
  cards: PortfolioCard[] // deja triees, la plus chere d'abord
}
