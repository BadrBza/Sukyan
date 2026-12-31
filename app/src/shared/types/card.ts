// Types du domaine "carte", partages par le scan et le portfolio. Miroir de
// engine/src/app/schemas/card/ : a mettre a jour si un schema Python change.

// Etat d'une carte, echelle Cardmarket (card_condition.py).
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

// Langue imprimee sur la carte (card_language.py).
export type CardLanguage = 'fr' | 'en' | 'ja' | 'zh-cn'

// Carte trouvee dans Valo.Data (card_info.py) : ce que le resultat affiche, et de quoi la
// retrouver (id et langue, envoyes pour l'ajouter au portfolio).
export interface CardInfo {
  id: string // identifiant Valo.Data, ex "15680"
  language: CardLanguage
  name: string
  set_name: string
  number: string
  image_url: string | null // image officielle (Valo.Data) ; null si le catalogue n'en a pas
  price: CardPrice | null
}
