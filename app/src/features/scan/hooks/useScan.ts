import { useState } from 'react'
import { useObjectUrl } from '../../../shared/hooks/useObjectUrl'
import { useSubmit } from '../../../shared/hooks/useSubmit'
import { checkImage } from '../../../shared/lib/image'
import { MAX_IMAGE_SIZE, scanCard } from '../api/scan'
import type { ScanOutput } from '../types'

// Etat du scan : image choisie, son apercu, l'envoi au backend et son resultat.
export function useScan() {
  const [image, setImage] = useState<File | null>(null)
  const [result, setResult] = useState<ScanOutput | null>(null)
  const preview = useObjectUrl(image)
  const { run, isSending, error, setError } = useSubmit()

  function selectImage(file: File | null) {
    setResult(null)
    // Utile surtout pour le glisser-deposer, qui accepte n'importe quel fichier.
    const problem = file && checkImage(file, MAX_IMAGE_SIZE)
    setError(problem)
    setImage(problem ? null : file)
  }

  async function submit() {
    if (!image) return
    setResult(null)
    await run(async () => setResult(await scanCard(image)))
  }

  return { preview, result, error, isSending, selectImage, submit }
}
