# TcgScanner - front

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
    pages/                # une page = assemble des features, sans logique propre
      LandingPage.tsx     # accueil : titre + bouton vers /scan
      ScanPage.tsx        # scan : photo a gauche, resultat a droite
    index.css             # charge Tailwind (seul fichier CSS)
  features/
    scan/                 # scan d'une carte en photo
      api/                # appels au backend (scanCard)
      components/         # ScanForm, ScanResult
      hooks/              # useScan : etat du scan
      types.ts            # donnees echangees + props des composants
    health/               # statut du backend (BackendStatus, useBackendStatus)
    chat/                 # question ecrite a l'assistant (api seulement, pas encore affiche)
  shared/
    components/Header.tsx # barre du haut (logo -> accueil), commune aux pages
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
(`className="flex gap-2"`), pas de fichier `.css` par composant. `src/app/index.css` ne fait
que charger Tailwind. Style clair et minimal : neutres `zinc`, un seul accent `indigo-600`,
police Inter (`@fontsource-variable/inter`, installee avec le projet, appliquee par une
classe sur `<body>` dans `index.html`).
