import type { ReactNode } from 'react'
import type { CardInfo } from '../../shared/types/card'

// Miroir de engine/src/app/schemas/scan/ : a mettre a jour si un schema Python change. Les
// types de la carte elle-meme sont dans shared/types/card.ts.

// Reponse de POST /api/v1/model/scan.
export interface ScanOutput {
  card: CardInfo | null // null si la carte n'a pas ete trouvee
}

// Props des composants de la feature.

export interface ScanFormProps {
  preview: string | null // image affichee : officielle apres un scan reussi, sinon la photo
  previewAlt: string
  onPreviewError: () => void // l'image officielle ne charge pas : on revient a la photo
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
  children?: ReactNode // actions sous le prix (ajout au portfolio)
}
