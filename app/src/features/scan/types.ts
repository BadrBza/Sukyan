// Miroir de engine/src/app/schemas/ : a mettre a jour si un schema Python change.

// Etat d'une carte, echelle Cardmarket (engine/src/app/schemas/card_condition.py).
export type CardCondition = 'MT' | 'NM' | 'EX' | 'GD' | 'LP' | 'PL' | 'PO'

// Prix Cardmarket en euros (card_price.py). estimated_for_condition = tendance x coefficient
// de l'etat : c'est une estimation, pas un prix Cardmarket.
export interface CardPrice {
  trend: number | null
  low: number | null
  average_30_days: number | null
  condition: CardCondition
  estimated_for_condition: number | null
  currency: string
}

// Carte trouvee dans TCGdex (card_info.py) : seulement ce que le resultat affiche.
export interface CardInfo {
  name: string
  set_name: string
  number: string
  price: CardPrice | null
}

// Reponse de POST /api/v1/model/scan.
export interface ScanOutput {
  answer: string
  card: CardInfo | null // null si la carte n'a pas ete trouvee
}

// Props des composants de la feature.

export interface ScanFormProps {
  preview: string | null // URL locale de l'apercu, null tant qu'aucune image n'est choisie
  isSending: boolean
  error: string | null // message affiche sous le bouton (fichier refuse ou echec du scan)
  onImageChange: (image: File | null) => void
  onSubmit: () => void
}

export interface PriceCardProps {
  card: CardInfo | null
}

export interface ScanResultProps {
  result: ScanOutput // la carte de resultat n'est affichee que quand un resultat existe
}
