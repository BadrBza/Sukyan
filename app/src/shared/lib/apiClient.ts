// URL du backend FastAPI, lue dans .env (VITE_API_URL).
const API_URL = import.meta.env.VITE_API_URL

// Routes de connexion : un 401 y est une vraie reponse (mauvais mot de passe, session finie),
// pas un jeton d'acces a renouveler.
const AUTH_PATH = '/api/v1/auth/'

// Appelle le backend et renvoie le JSON de la reponse, type avec T (undefined pour un 204).
// Leve une erreur si le backend repond autre chose qu'un statut 2xx, avec son message
// ("detail") quand il en donne un.
//
// Le jeton d'acces (cookie) ne vit que quelques minutes : sur un 401, on en redemande un avec
// le jeton de renouvellement, puis on rejoue la requete une seule fois.
export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response = await send(path, init)
  if (response.status === 401 && !path.startsWith(AUTH_PATH) && (await refreshSession())) {
    response = await send(path, init)
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null)
    throw new Error(errorMessage(body?.detail, response.status))
  }

  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}

function apiUrl(path: string): string {
  return `${API_URL}${path}`
}

function send(path: string, init?: RequestInit): Promise<Response> {
  // Un FormData (envoi de fichier) fixe lui-meme son Content-Type : ne pas l'ecraser.
  const isJson = !(init?.body instanceof FormData)
  return fetch(apiUrl(path), {
    ...init,
    // Envoie les cookies de session (connexion) au backend, qui est sur un autre port.
    credentials: 'include',
    headers: { ...(isJson && { 'Content-Type': 'application/json' }), ...init?.headers },
  })
}

// Renouvellement en cours, partage : si plusieurs requetes recoivent un 401 en meme temps,
// une seule demande part (chaque jeton de renouvellement ne sert qu'une fois).
let refreshing: Promise<boolean> | null = null

// Vrai si le backend a delivre de nouveaux jetons (dans les cookies).
function refreshSession(): Promise<boolean> {
  refreshing ??= fetch(apiUrl(`${AUTH_PATH}refresh`), { method: 'POST', credentials: 'include' })
    .then((response) => response.ok)
    .catch(() => false)
    .finally(() => {
      refreshing = null
    })
  return refreshing
}

// "detail" est un texte pour les erreurs metier, une liste pour les champs invalides (422).
function errorMessage(detail: unknown, status: number): string {
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail)) return 'Vérifie les champs du formulaire.'
  return `Erreur ${status}`
}
