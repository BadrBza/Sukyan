import { useEffect, useMemo } from 'react'

// URL locale vers un fichier choisi (apercu d'une photo avant l'envoi), null sans fichier.
// Liberee quand le fichier change et quand le composant disparait.
export function useObjectUrl(file: File | null): string | null {
  const url = useMemo(() => (file ? URL.createObjectURL(file) : null), [file])
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url)
    },
    [url],
  )
  return url
}
