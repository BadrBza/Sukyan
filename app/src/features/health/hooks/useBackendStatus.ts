import { useEffect, useState } from 'react'
import { getHealth } from '../api/health'
import type { BackendStatus } from '../types'

// Verifie une fois, au chargement de la page, que le backend repond.
export function useBackendStatus(): BackendStatus {
  const [status, setStatus] = useState<BackendStatus>('loading')

  useEffect(() => {
    getHealth()
      .then(() => setStatus('ok'))
      .catch(() => setStatus('down'))
  }, [])

  return status
}
