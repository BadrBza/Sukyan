import { useState } from 'react'

// Envoi d'un formulaire : "en cours" pendant l'appel, et le message d'erreur s'il echoue.
// run(action) lance l'appel ; setError permet d'afficher une erreur trouvee avant l'envoi
// (photo refusee...).
export function useSubmit() {
  const [isSending, setIsSending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function run(action: () => Promise<unknown>): Promise<void> {
    setIsSending(true)
    setError(null)
    try {
      await action()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur inconnue')
    } finally {
      setIsSending(false)
    }
  }

  return { run, isSending, error, setError }
}
