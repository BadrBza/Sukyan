import { useState } from 'react'
import { useObjectUrl } from '../../../shared/hooks/useObjectUrl'
import { useSubmit } from '../../../shared/hooks/useSubmit'
import { checkImage } from '../../../shared/lib/image'
import { MAX_IMAGE_SIZE, scanCard } from '../api/scan'
import type { ScanOutput } from '../types'

// Etat du scan : image choisie, son apercu, l'envoi au backend et son resultat.
// Apres un scan reussi, l'apercu montre l'image officielle de la carte (Valo.Data) a la place de la
// photo ; sans image officielle, ou si elle ne charge pas, la photo reste.
export function useScan() {
  const [image, setImage] = useState<File | null>(null)
  const [result, setResult] = useState<ScanOutput | null>(null)
  const [brokenImage, setBrokenImage] = useState<string | null>(null)
  const photo = useObjectUrl(image)
  const { run, isSending, error, setError } = useSubmit()

  const card = result?.card
  const officialImage = card?.image_url && card.image_url !== brokenImage ? card.image_url : null
  const preview = officialImage ?? photo
  const previewAlt = officialImage ? `${card?.name} (image officielle)` : 'Carte choisie'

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

  function handlePreviewError() {
    if (officialImage) setBrokenImage(officialImage)
  }

  return {
    preview,
    previewAlt,
    result,
    error,
    isSending,
    selectImage,
    submit,
    handlePreviewError,
  }
}
