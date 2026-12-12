// Cartes du fond anime : les images telechargees par `npm run showcase:fetch` dans
// src/assets/showcase/<jeu>/. Le nom du dossier donne le jeu. Sans images, la liste est vide
// (et le fond n'apparait pas).

export interface ShowcaseCard {
  game: string // pokemon, magic, yugioh, onepiece, riftbound
  src: string
}

const files = import.meta.glob<string>('../../assets/showcase/*/*.{png,jpg,jpeg,webp}', {
  eager: true,
  import: 'default',
})

function byGame(): Map<string, string[]> {
  const games = new Map<string, string[]>()
  for (const [path, src] of Object.entries(files).sort(([a], [b]) => a.localeCompare(b))) {
    const game = path.split('/').at(-2) ?? 'autre'
    games.set(game, [...(games.get(game) ?? []), src])
  }
  return games
}

// Les jeux en alternance (une carte de chaque, puis on recommence) : les univers se melangent.
function interleave(games: Map<string, string[]>): ShowcaseCard[] {
  const lists = [...games.entries()]
  const longest = Math.max(0, ...lists.map(([, srcs]) => srcs.length))
  const cards: ShowcaseCard[] = []
  for (let i = 0; i < longest; i++) {
    for (const [game, srcs] of lists) {
      if (srcs[i]) cards.push({ game, src: srcs[i] })
    }
  }
  return cards
}

export const SHOWCASE_CARDS = interleave(byGame())
