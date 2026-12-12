// Reponse de GET /api/v1/health (engine/src/app/api/v1/endpoints/health.py).
export interface Health {
  status: string
}

// Le backend repond-il ? 'loading' tant que la verification n'est pas finie.
export type BackendStatus = 'loading' | 'ok' | 'down'
