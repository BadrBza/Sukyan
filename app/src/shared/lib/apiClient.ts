// URL du backend FastAPI, lue dans .env (VITE_API_URL).
const API_URL = import.meta.env.VITE_API_URL

// Appelle le backend et renvoie le JSON de la reponse, type avec T.
// Leve une erreur si le backend repond autre chose qu'un statut 2xx, avec son message
// ("detail") quand il en donne un.
export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  // Un FormData (envoi de fichier) fixe lui-meme son Content-Type : ne pas l'ecraser.
  const isJson = !(init?.body instanceof FormData)
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: { ...(isJson && { 'Content-Type': 'application/json' }), ...init?.headers },
  })

  if (!response.ok) {
    const body = await response.json().catch(() => null)
    throw new Error(typeof body?.detail === 'string' ? body.detail : `Erreur ${response.status}`)
  }

  return response.json() as Promise<T>
}
