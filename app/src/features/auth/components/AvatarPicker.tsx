import { useRef } from 'react'
import { useObjectUrl } from '../../../shared/hooks/useObjectUrl'
import { imageHint } from '../../../shared/lib/image'
import { HiddenImageInput } from '../../../shared/ui/HiddenImageInput'
import { BUTTON, LABEL, SECONDARY } from '../../../shared/ui/styles'
import { MAX_AVATAR_SIZE } from '../api/auth'
import { UserIcon } from './UserIcon'

export interface AvatarPickerProps {
  file: File | null
  disabled: boolean
  onChange: (file: File | null) => void // le fichier choisi est verifie par la page
}

// Photo de profil facultative : apercu rond, bouton pour la choisir ou la changer, et pour la
// retirer.
export function AvatarPicker({ file, disabled, onChange }: AvatarPickerProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const preview = useObjectUrl(file)

  return (
    <div className="flex flex-col gap-1.5">
      <span className={LABEL}>
        Photo de profil <span className="font-normal text-zinc-400">(facultative)</span>
      </span>
      <div className="flex items-center gap-4">
        <span className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-full bg-zinc-100 text-zinc-400 ring-1 ring-zinc-200">
          {preview ? (
            <img
              src={preview}
              alt="Aperçu de la photo de profil"
              className="size-full object-cover"
            />
          ) : (
            <UserIcon className="size-7" />
          )}
        </span>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={disabled}
            onClick={() => inputRef.current?.click()}
            className={`${BUTTON} ${SECONDARY}`}
          >
            {file ? 'Changer' : 'Choisir une photo'}
          </button>
          {file && (
            <button
              type="button"
              disabled={disabled}
              onClick={() => onChange(null)}
              className={`${BUTTON} text-zinc-500 hover:text-(--brand-navy)`}
            >
              Retirer
            </button>
          )}
        </div>
      </div>
      <p className="text-xs text-zinc-500">{imageHint(MAX_AVATAR_SIZE)}</p>
      <HiddenImageInput ref={inputRef} onFileChange={onChange} />
    </div>
  )
}
