import type { ComponentProps } from 'react'
import { ACCEPTED_IMAGE_TYPES } from '../lib/image'

export interface HiddenImageInputProps extends Omit<
  ComponentProps<'input'>,
  'type' | 'accept' | 'onChange'
> {
  onFileChange: (file: File | null) => void
}

// Choix d'une photo (JPEG, PNG ou WebP) par un <input type="file"> cache : un bouton l'ouvre
// avec ref.current.click(). Le champ est vide apres chaque choix, pour pouvoir rechoisir le
// meme fichier.
export function HiddenImageInput({ onFileChange, ...inputProps }: HiddenImageInputProps) {
  return (
    <input
      type="file"
      accept={ACCEPTED_IMAGE_TYPES.join(',')}
      className="hidden"
      {...inputProps}
      onChange={(event) => {
        onFileChange(event.target.files?.[0] ?? null)
        event.target.value = ''
      }}
    />
  )
}
