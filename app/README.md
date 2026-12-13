# Sukyan - front

Front React + TypeScript (Vite) + Tailwind CSS + React Router, qui parle au backend FastAPI du dossier `../engine`.

## Demarrer

```bash
npm install
cp .env.example .env     # VITE_API_URL = adresse du backend (http://localhost:8000)
npm run dev
```

Ouvrir http://localhost:5173 (et pas 127.0.0.1:5173 : c'est une autre origine,
refusee par le CORS du backend sauf si on l'ajoute a `CORS_ORIGINS` dans `engine/.env`).
Le backend doit tourner en parallele (voir `../engine/README.md`).

`VITE_API_URL` doit pointer sur `http://localhost:8000`, pas `127.0.0.1:8000` : le front et
l'API doivent etre sur le meme site (`localhost`), sinon le navigateur bloque les cookies de
connexion.

## Commandes

- `npm run dev` : serveur de dev avec rechargement a chaud
- `npm run build` : verification des types (`tsc -b`) puis build de production dans `dist/`
- `npm run lint` : lint (Oxlint)

## Structure

Decoupage par feature : tout ce qui concerne une fonctionnalite est dans son dossier.
Supprimer une feature = supprimer son dossier.

```
src/
  main.tsx                # point d'entree (monte <App /> dans <AuthProvider>)
  app/
    App.tsx               # les routes : / (accueil), /scan, /connexion, /inscription ; URL inconnue -> /
    Layout.tsx            # cadre commun : Navbar, la page (<Outlet />), Footer
    Navbar.tsx            # barre du haut : logo (lien vers l'accueil), puis "Me connecter" ou le profil
    pages/                # une page = assemble des features, sans logique propre
      LandingPage.tsx     # accueil : bouton vers /scan ; liens connexion / inscription si deconnecte
      ScanPage.tsx        # scan : photo a gauche, resultat a droite
      LoginPage.tsx       # /connexion : email + mot de passe
      RegisterPage.tsx    # /inscription : photo de profil (facultative), pseudo, email, mot de passe
    index.css             # charge Tailwind + couleurs et police des titres (variables CSS)
  features/
    auth/                 # connexion, inscription, profil
      api/                # login, register (FormData avec la photo), logout, getMe
      context/            # AuthProvider (compte connecte, charge au demarrage) + AuthContext
      hooks/              # useAuth : lit le contexte
      components/         # LoginForm, RegisterForm, AuthCard (cadre des 2 pages), UserMenu (profil dans la navbar), Avatar, AvatarPicker, TextField
      types.ts            # User, LoginInput, RegisterInput
    scan/                 # scan d'une carte en photo
      api/                # appels au backend (scanCard)
      components/         # ScanForm (photo, analyse, erreur), ScanResult (le prix, affiche seulement avec un resultat), PriceCard
      hooks/              # useScan : etat du scan
      types.ts            # donnees echangees + props des composants
    showcase/             # fond anime : cartes des differents TCG qui defilent (CardBackground)
  shared/
    components/
      Footer.tsx          # pied de page : logo, slogan, mentions
      Logo.tsx            # logo (carte à jouer : enseignes, étoile et goutte, couleur du texte)
    lib/apiClient.ts      # request<T>(), la seule fonction qui appelle le backend
    lib/image.ts          # checkImage : format (JPEG, PNG, WebP) et taille max, pour le scan et l'avatar
    hooks/                # useSubmit (envoi d'un formulaire : en cours, erreur), useObjectUrl (apercu d'une photo)
    ui/                   # styles communs (PANEL, BUTTON, INPUT...), PageHeader, SubmitButton, FormAlert, HiddenImageInput
  vite-env.d.ts           # types des variables de .env
```

Ne mettre dans `shared/` que ce qui sert a plusieurs features, et rien qui depende d'une feature
(la Navbar, qui affiche le profil, est donc dans `app/`).

## Ajouter un appel au backend

1. Dans `src/features/<feature>/types.ts`, ecrire les interfaces qui recopient les schemas
   Pydantic du backend (`engine/src/app/schemas/`, un type par fichier).
2. Dans `src/features/<feature>/api/`, ajouter une fonction typee qui appelle `request<T>()`.
3. Si un schema Python change, mettre a jour l'interface TypeScript correspondante.

## Connexion

Le backend pose deux cookies HttpOnly : le front ne voit jamais les jetons, il les envoie
simplement avec chaque requete (`credentials: 'include'` dans `apiClient`).

- Le jeton d'acces ne vit que 15 minutes. Quand une requete repond 401, `apiClient` appelle
  `POST /api/v1/auth/refresh` une fois (une seule demande, meme si plusieurs requetes echouent
  en meme temps), puis rejoue la requete. Si le renouvellement echoue, l'utilisateur est
  deconnecte.
- `useAuth()` donne `user` (ou `null`), `isLoading`, `login`, `register` et `logout`.
- Au chargement d'une page, la console affiche des 401 quand personne n'est connecte : c'est
  la reponse normale de `/users/me` et de `/auth/refresh`.

## Styles

Tailwind CSS 4 (plugin `@tailwindcss/vite`) : les styles s'ecrivent en classes dans le JSX
(`className="flex gap-2"`), pas de fichier `.css` par composant.

Direction artistique : sobre, fond blanc, coins arrondis, boutons bleus, titres en minuscules
(majuscule en debut de phrase).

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

