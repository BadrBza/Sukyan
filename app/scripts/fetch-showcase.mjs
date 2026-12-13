// Telecharge les images des cartes du fond anime (feature showcase) dans
// src/assets/showcase/<jeu>/. A lancer une fois : npm run showcase:fetch
// Les images restent hors de git (elles appartiennent aux editeurs des jeux).
//
// Pour changer les cartes : modifier CATALOGUE, puis relancer le script.

import { mkdir, rm, writeFile } from 'node:fs/promises'
import { extname } from 'node:path'

const OUT_DIR = new URL('../src/assets/showcase/', import.meta.url)
const PAUSE_MS = 100 // entre deux appels, par politesse envers les API
const HEADERS = {
  'User-Agent': 'Sukyan/0.1 (showcase)',
  Accept: 'application/json',
}

function env(name) {
  const value = process.env[name]
  if (!value) throw new Error(`${name} manque dans .env (voir .env.example)`)
  return value.replace(/\/$/, '')
}

const api = {
  tcgdex: env('SHOWCASE_TCGDEX_API_URL'),
  scryfall: env('SHOWCASE_SCRYFALL_API_URL'),
  ygoprodeck: env('SHOWCASE_YGOPRODECK_API_URL'),
  optcg: env('SHOWCASE_OPTCG_API_URL'),
  riftcodex: env('SHOWCASE_RIFTCODEX_API_URL'),
}

// Chaque carte : un id (nom du fichier) et la fonction qui trouve l'URL de son image.
// Pour chaque jeu, des cartes parmi les plus recherchees (et les plus cheres) des collectionneurs.
const CATALOGUE = {
  // Dracaufeu brillant, Noctali VMAX et Rayquaza VMAX (illustrations alternatives), Dracaufeu
  // du Set de Base, Lugia de Neo Genesis.
  pokemon: ['neo4-107', 'swsh7-215', 'swsh7-218', 'base1-4', 'neo1-9'].map((id) => ({
    id,
    image: async () => `${(await getJson(`${api.tcgdex}/cards/${id}`)).image}/high.webp`,
  })),
  // Le "Power Nine", dans l'edition Alpha (lea), la plus recherchee.
  magic: ['Black Lotus', 'Ancestral Recall', 'Time Walk', 'Mox Sapphire', 'Timetwister'].map(
    (name) => ({
      id: slug(name),
      image: async () =>
        (await getJson(`${api.scryfall}/cards/named?exact=${encodeURIComponent(name)}&set=lea`))
          .image_uris.normal,
    }),
  ),
  yugioh: [
    'Black Luster Soldier',
    'Blue-Eyes White Dragon',
    'Dark Magician Girl',
    'Red-Eyes Black Dragon',
    'Exodia the Forbidden One',
  ].map((name) => ({
    id: slug(name),
    image: async () =>
      (await getJson(`${api.ygoprodeck}/cardinfo.php?name=${encodeURIComponent(name)}`)).data[0]
        .card_images[0].image_url,
  })),
  // Secretes rares (SEC) : Luffy Gear 5, Gol D. Roger, Zoro, Shanks, Sogeking.
  // Les starters (ST..) sont sous /decks, les boosters (OP..) sous /sets.
  onepiece: ['OP05-119', 'OP09-118', 'OP06-118', 'OP01-120', 'OP03-122'].map((id) => ({
    id,
    image: async () => {
      const kind = id.startsWith('ST') ? 'decks' : 'sets'
      const versions = await getJson(`${api.optcg}/${kind}/card/${id}/`)
      // Plusieurs versions par carte (illustrations alternatives) : on garde la plus chere.
      const price = (card) => Number(card.market_price) || 0
      return versions.reduce((best, card) => (price(card) > price(best) ? card : best)).card_image
    },
  })),
  // Les "Overnumbered" d'Origins, versions rares des champions.
  riftbound: [
    ['Jinx', 'ogn-301-298'],
    ['Yasuo', 'ogn-305-298'],
    ['Volibear', 'ogn-300-298'],
    ['Lee Sin', 'ogn-304-298'],
    ['Miss Fortune', 'ogn-309-298'],
  ].map(([name, riftboundId]) => ({
    id: riftboundId,
    ext: '.webp',
    image: async () => {
      const { items } = await getJson(
        `${api.riftcodex}/cards/name?fuzzy=${encodeURIComponent(name)}`,
      )
      const card = items.find((item) => item.riftbound_id === riftboundId)
      if (!card) throw new Error(`${riftboundId} introuvable`)
      // Les PNG d'origine font ~1 Mo : le CDN de Riot les sert en WebP de 400 px (~40 Ko).
      const url = new URL(card.media.image_url)
      url.searchParams.set('w', '400')
      url.searchParams.set('fm', 'webp')
      return url.href
    },
  })),
}

function slug(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

const pause = () => new Promise((resolve) => setTimeout(resolve, PAUSE_MS))

async function getJson(url) {
  await pause()
  const response = await fetch(url, { headers: HEADERS })
  if (!response.ok) throw new Error(`${response.status} sur ${url}`)
  return response.json()
}

async function download(url, path) {
  await pause()
  const response = await fetch(url, {
    headers: { 'User-Agent': HEADERS['User-Agent'] },
  })
  if (!response.ok) throw new Error(`${response.status} sur ${url}`)
  await writeFile(path, Buffer.from(await response.arrayBuffer()))
}

let ok = 0
const failures = []
await rm(OUT_DIR, { recursive: true, force: true }) // repart de zero : le catalogue fait foi
for (const [game, cards] of Object.entries(CATALOGUE)) {
  const dir = new URL(`${game}/`, OUT_DIR)
  await mkdir(dir, { recursive: true })
  for (const card of cards) {
    try {
      const url = await card.image()
      const ext = card.ext ?? (extname(new URL(url).pathname) || '.jpg')
      await download(url, new URL(`${card.id}${ext}`, dir))
      ok++
      console.log(`ok   ${game}/${card.id}`)
    } catch (error) {
      failures.push(`${game}/${card.id} : ${error.message}`)
      console.log(`ERR  ${game}/${card.id} : ${error.message}`)
    }
  }
}
console.log(`\n${ok} image(s) telechargee(s), ${failures.length} echec(s).`)
if (failures.length) process.exitCode = 1
