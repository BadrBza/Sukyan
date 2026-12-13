// Formats d'image acceptes par le backend (image_type dans engine/src/app/utils/image.py).
// Verifies ici pour un message clair avant l'envoi ; le backend les reverifie de toute facon.
export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const FORMATS_LABEL = 'JPEG, PNG ou WebP'

// Message d'erreur si l'image ne peut pas etre envoyee, null si elle est acceptee. Meme regle
// que check_image cote backend : utilisee pour le scan et pour la photo de profil.
export function checkImage(file: File, maxSize: number): string | null {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    return `Format non géré : choisis une photo ${FORMATS_LABEL}.`
  }
  if (file.size > maxSize) return `Image trop lourde (${toMo(maxSize)} Mo maximum).`
  return null
}

// Aide affichee sous un choix de photo : "JPEG, PNG ou WebP · 2 Mo max".
export function imageHint(maxSize: number): string {
  return `${FORMATS_LABEL} · ${toMo(maxSize)} Mo max`
}

function toMo(size: number): number {
  return size / (1024 * 1024)
}
