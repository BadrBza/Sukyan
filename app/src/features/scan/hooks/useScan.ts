import { useState } from 'react'
import { ACCEPTED_IMAGE_TYPES, MAX_IMAGE_SIZE, scanCard } from '../api/scan'
import type { ScanOutput } from '../types'

// Message d'erreur si le fichier ne peut pas etre envoye, null s'il est accepte.
// (Utile surtout pour le glisser-deposer, qui accepte n'importe quel fichier.)
function checkImage(file: File): string | null {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    return 'Format non géré : choisis une photo JPEG, PNG ou WebP.'
  }
  if (file.size > MAX_IMAGE_SIZE) return 'Image trop lourde (10 Mo maximum).'
  return null
}

// Etat du scan : image choisie, son apercu, l'envoi au backend et son resultat.
export function useScan() {
  const [image, setImage] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [result, setResult] = useState<ScanOutput | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isSending, setIsSending] = useState(false)

  function selectImage(file: File | null) {
    // Apercu : une URL locale vers le fichier, celle de l'image precedente est liberee.
    if (preview) URL.revokeObjectURL(preview)
    setResult(null)
    setError(null)

    const problem = file && checkImage(file)
    if (problem) {
      setPreview(null)
      setImage(null)
      setError(problem)
      return
    }
    setPreview(file && URL.createObjectURL(file))
    setImage(file)
  }

  async function submit() {
    if (!image) return
    setIsSending(true)
    setResult(null)
    setError(null)

    try {
      setResult(await scanCard(image))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur inconnue')
    } finally {
      setIsSending(false)
    }
  }

  return { preview, result, error, isSending, selectImage, submit }
}
