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
}

// Cartes Pokemon (identifiants TCGdex, toutes avec une image en francais) : toutes les epoques
// (Set de Base, Neo, EX, XY, Soleil et Lune, Epee et Bouclier, Ecarlate et Violet), tous les
// types, des holos d'origine aux illustrations alternatives. Dans l'ordre du fond : deux
// voisines ne se ressemblent pas (type, epoque, style).
const POKEMON = [
  'base1-4', // Dracaufeu, Set de Base
  'swsh7-215', // Noctali VMAX, illustration alternative
  'sv03.5-200', // Tortank-ex, 151
  'neo1-9', // Lugia, Neo Genesis
  'swsh4-188', // Pikachu VMAX arc-en-ciel
  'sm9-165', // Ectoplasma et Mimiqui GX
  'base1-15', // Florizarre, Set de Base
  'sv02-203', // Magicarpe, illustration rare
  'swsh7-218', // Rayquaza VMAX, illustration alternative
  'neo3-7', // Ho-oh, Neo Revelation
  'sv01-245', // Gardevoir-ex
  'base2-11', // Ronflex, Jungle
  'swsh8-271', // Ectoplasma VMAX, illustration alternative
  'sv03.5-202', // Electhor-ex, 151
  'neo2-13', // Noctali, Neo Discovery
  'swsh7-205', // Phyllali VMAX, illustration alternative
  'sv06-214', // Amphinobi-ex
  'base1-10', // Mewtwo, Set de Base
  'swsh12-186', // Lugia V, illustration alternative
  'sv04.5-234', // Dracaufeu-ex chromatique
  'swsh7-209', // Givrali VMAX, illustration alternative
  'neo1-17', // Typhlosion, Neo Genesis
  'sv02-269', // Mashynn, dresseur
  'swsh8-269', // Mew VMAX, illustration alternative
  'ex3-97', // Rayquaza ex, EX Dragon
  'sv08-238', // Pikachu-ex
  'swsh7-212', // Nymphali VMAX, illustration alternative
  'neo4-107', // Dracaufeu brillant, Neo Destiny
  'sv01-244', // Miraidon-ex
  'swsh11-186', // Giratina V, illustration alternative
  'sv03.5-198', // Florizarre-ex, 151
  'sm11-222', // Mewtwo et Mew GX
]

// Chaque carte : un id (nom du fichier) et la fonction qui trouve l'URL de son image. Un dossier
// par jeu (src/assets/showcase/<jeu>/) : seul Pokemon pour l'instant, comme le scan.
const CATALOGUE = {
  pokemon: POKEMON.map((id) => ({
    id,
    image: async () =>
      `${(await getJson(`${api.tcgdex}/cards/${encodeURIComponent(id)}`)).image}/high.webp`,
  })),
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
      const ext = extname(new URL(url).pathname) || '.jpg'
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
