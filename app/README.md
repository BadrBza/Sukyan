# Sukyan - front

Front React + TypeScript (Vite) + Tailwind CSS + React Router, qui parle au backend FastAPI du dossier `../engine`.

## Demarrer

```bash
npm install
cp .env.example .env     # VITE_API_URL = adresse du backend
npm run dev
```

Ouvrir http://localhost:5173 (et pas 127.0.0.1:5173 : c'est une autre origine,
refusee par le CORS du backend sauf si on l'ajoute a `CORS_ORIGINS` dans `engine/.env`).
Le backend doit tourner en parallele (voir `../engine/README.md`).

## Commandes

- `npm run dev` : serveur de dev avec rechargement a chaud
- `npm run build` : verification des types (`tsc -b`) puis build de production dans `dist/`
- `npm run lint` : lint (Oxlint)

## Structure

Decoupage par feature : tout ce qui concerne une fonctionnalite est dans son dossier.
Supprimer une feature = supprimer son dossier.

```
src/
  main.tsx                # point d'entree (monte <App />)
  app/
    App.tsx               # les routes : / (accueil), /scan ; URL inconnue -> /
    Layout.tsx            # cadre commun : Navbar, la page (<Outlet />), Footer
    pages/                # une page = assemble des features, sans logique propre
      LandingPage.tsx     # accueil : panneau bleu, bouton vers /scan
      ScanPage.tsx        # scan : photo a gauche, resultat a droite
    index.css             # charge Tailwind + couleurs et police des titres (variables CSS)
  features/
    scan/                 # scan d'une carte en photo
      api/                # appels au backend (scanCard)
      components/         # ScanForm (photo, analyse, erreur), ScanResult (le prix, affiche seulement avec un resultat), PriceCard
      hooks/              # useScan : etat du scan
      types.ts            # donnees echangees + props des composants
    health/               # statut du backend (BackendStatus, useBackendStatus), plus affiche pour l'instant
    chat/                 # question ecrite a l'assistant (api seulement, pas encore affiche)
    showcase/             # fond anime : cartes des differents TCG qui defilent (CardBackground)
  shared/
    components/
      Navbar.tsx          # barre du haut : logo a gauche (lien vers l'accueil), lien Scanner
      Footer.tsx          # pied de page : logo, slogan, mentions
      Logo.tsx            # logo (éventail de 5 cartes, couleur du texte)
    lib/apiClient.ts      # request<T>(), la seule fonction qui appelle le backend
  vite-env.d.ts           # types des variables de .env
```

Ne mettre dans `shared/` que ce qui sert a plusieurs features.

## Ajouter un appel au backend

1. Dans `src/features/<feature>/types.ts`, ecrire les interfaces qui recopient les schemas
   Pydantic du backend (`engine/src/app/schemas/`, un type par fichier).
2. Dans `src/features/<feature>/api/`, ajouter une fonction typee qui appelle `request<T>()`.
3. Si un schema Python change, mettre a jour l'interface TypeScript correspondante.

## Styles

Tailwind CSS 4 (plugin `@tailwindcss/vite`) : les styles s'ecrivent en classes dans le JSX
(`className="flex gap-2"`), pas de fichier `.css` par composant.

Direction artistique : fond blanc, grands panneaux bleu ciel, boutons jaunes rectangulaires,
titres en majuscules.

- Couleurs : palette sobre, sans jaune ni rouge (bleu `#2a75bb`, bleus nuit `#003a70` et
  `#0a1e3c`), en variables CSS dans `src/app/index.css` (`--brand-blue`, `--brand-navy`,
  `--brand-navy-dark`...), utilisees en classes Tailwind : `bg-(--brand-blue)`,
  `text-(--brand-navy)`. Boutons bleus (bleu nuit au survol), texte blanc sur le bleu et le
  bleu nuit.
- Polices : Montserrat pour les titres (`font-(family-name:--font-display)`), Inter pour le
  texte (classe sur `<body>` dans `index.html`). Les deux sont installees avec le projet
  (`@fontsource-variable/*`) et importees dans `src/main.tsx`.

## Fond anime (cartes des differents TCG)

Les pages affichent en fond des rangees de cartes qui defilent : Pokemon, Magic, Yu-Gi-Oh,
One Piece et Riftbound (`features/showcase/`). Bien visible sur l'accueil (sous un voile bleu nuit qui garde le
texte lisible), tres discret sur la page de scan, immobile si le systeme demande moins d'animations.

Les images ne sont pas dans git (elles appartiennent aux editeurs des jeux) : on les
telecharge une fois, apres avoir copie les lignes `SHOWCASE_*` de `.env.example` dans `.env` :

```bash
npm run showcase:fetch   # 25 images dans src/assets/showcase/<jeu>/
```

Sources : TCGdex, Scryfall, YGOPRODeck, OPTCG API, Riftcodex. Pour changer les cartes, modifier
`CATALOGUE` dans `scripts/fetch-showcase.mjs` puis relancer la commande. Sans images, l'app
fonctionne, simplement sans fond anime.

Droits : ces cartes restent la propriete de leurs editeurs (The Pokemon Company, Wizards of
the Coast, Konami, Bandai, Riot Games). Avant une mise en ligne publique, verifier leurs
politiques sur les contenus de fans.

