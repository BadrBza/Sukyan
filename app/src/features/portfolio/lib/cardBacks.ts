// Dos des cartes pour l'apercu 3D : src/assets/card-backs/eu.webp et jp.webp, copies a la main
// (hors de git, droits de l'editeur). import.meta.glob : sans eux, le build passe quand meme et
// l'apercu dessine un dos de secours.
import type { CardLanguage } from '../../../shared/types/card'

const files = import.meta.glob<string>('../../../assets/card-backs/*.webp', {
  eager: true,
  import: 'default',
})

function backNamed(name: string): string | null {
  const path = Object.keys(files).find((candidate) => candidate.endsWith(`/${name}.webp`))
  return path ? files[path] : null
}

// Dos japonais pour les cartes japonaises, dos europeen (le meme qu'aux Etats-Unis) pour les
// autres. Les cartes chinoises ont leur propre dos : faute d'image, elles prennent l'europeen.
export function cardBack(language: CardLanguage): string | null {
  return backNamed(language === 'ja' ? 'jp' : 'eu')
}
