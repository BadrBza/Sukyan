import { request } from '../../../shared/lib/apiClient'
import type { ScanOutput } from '../types'

// Formats et taille acceptes par le backend (image_type et MAX_IMAGE_SIZE dans
// engine/src/app/utils/image.py). Verifies ici pour un message clair avant l'envoi ;
// le backend les reverifie de toute facon.
export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
export const MAX_IMAGE_SIZE = 10 * 1024 * 1024 // 10 Mo

// Envoie la photo d'une carte : le modele la lit, puis donne ses infos et son prix.
export function scanCard(image: File): Promise<ScanOutput> {
  const body = new FormData()
  body.append('image', image)
  return request<ScanOutput>('/api/v1/model/scan', { method: 'POST', body })
}
