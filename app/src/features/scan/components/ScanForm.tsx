import { useRef, useState, type ChangeEvent, type DragEvent, type SubmitEvent } from 'react'
import { ACCEPTED_IMAGE_TYPES } from '../api/scan'
import { PANEL } from '../styles'
import type { ScanFormProps } from '../types'

const ACCEPT = ACCEPTED_IMAGE_TYPES.join(',')

// Boutons : meme hauteur, meme arrondi, police du texte (pas de majuscules).
const BUTTON =
  'inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold whitespace-nowrap transition disabled:cursor-not-allowed'
const SECONDARY =
  'bg-white text-(--brand-navy) ring-1 ring-zinc-300 ring-inset enabled:hover:bg-zinc-50 disabled:text-zinc-400'

// Choix de la photo (clic, glisser-deposer ou appareil photo sur mobile), apercu,
// bouton d'analyse et message d'erreur.
export function ScanForm({ preview, isSending, error, onImageChange, onSubmit }: ScanFormProps) {
  const galleryRef = useRef<HTMLInputElement>(null)
  const cameraRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)

  const openGallery = () => galleryRef.current?.click()
  const openCamera = () => cameraRef.current?.click()

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onImageChange(event.target.files?.[0] ?? null)
    event.target.value = '' // permet de rechoisir le meme fichier
  }

  function handleDragOver(event: DragEvent<HTMLElement>) {
    event.preventDefault() // sans ca, le navigateur ouvre le fichier depose
    if (!isSending) setIsDragging(true)
  }

  function handleDrop(event: DragEvent<HTMLElement>) {
    event.preventDefault()
    setIsDragging(false)
    const file = event.dataTransfer.files[0]
    if (file && !isSending) onImageChange(file)
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    onSubmit()
  }

  const dragProps = {
    onDragOver: handleDragOver,
    onDragLeave: () => setIsDragging(false),
    onDrop: handleDrop,
  }

  return (
    <form onSubmit={handleSubmit} className={`flex flex-col gap-4 ${PANEL}`}>
      {preview ? (
        <div
          {...dragProps}
          className={`flex justify-center rounded-xl p-4 transition ${
            isDragging ? 'bg-sky-50 ring-2 ring-(--brand-blue)' : 'bg-zinc-50'
          }`}
        >
          <div className="relative overflow-hidden rounded-lg">
            <img
              src={preview}
              alt="Carte choisie"
              className={`max-h-80 transition sm:max-h-96 ${isSending ? 'opacity-60' : ''}`}
            />
            {isSending && (
              <span
                aria-hidden="true"
                className="absolute inset-x-0 h-0.5 animate-[scan-line_1.4s_ease-in-out_infinite_alternate] bg-white motion-reduce:hidden"
              />
            )}
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={openGallery}
          {...dragProps}
          className={`flex min-h-40 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed p-6 text-center transition sm:min-h-72 ${
            isDragging
              ? 'border-(--brand-blue) bg-sky-50'
              : 'border-zinc-300 hover:border-zinc-400 hover:bg-zinc-50'
          }`}
        >
          <UploadIcon />
          <span className="mt-1 text-sm text-zinc-700">
            <span className="hidden sm:inline">Glisse une photo ici ou </span>
            <span className="font-medium text-(--brand-blue)">
              <span className="sm:hidden">Choisis une photo</span>
              <span className="hidden sm:inline">parcours tes fichiers</span>
            </span>
          </span>
          <span className="text-xs text-zinc-400">JPEG, PNG ou WebP · 10 Mo max</span>
        </button>
      )}

      <input
        ref={galleryRef}
        type="file"
        accept={ACCEPT}
        onChange={handleChange}
        disabled={isSending}
        className="hidden"
      />
      <input
        ref={cameraRef}
        type="file"
        accept={ACCEPT}
        capture="environment"
        onChange={handleChange}
        disabled={isSending}
        className="hidden"
      />

      {/* Sans photo, sur mobile : l'appareil photo directement, ou la galerie. */}
      {!preview && (
        <div className="grid grid-cols-2 gap-3 sm:hidden">
          <button type="button" onClick={openCamera} className={`${BUTTON} ${SECONDARY}`}>
            <CameraIcon />
            Appareil photo
          </button>
          <button type="button" onClick={openGallery} className={`${BUTTON} ${SECONDARY}`}>
            <ImageIcon />
            Galerie
          </button>
        </div>
      )}

      <div className="flex gap-3">
        {preview && (
          <button
            type="button"
            onClick={openGallery}
            disabled={isSending}
            className={`${BUTTON} ${SECONDARY} shrink-0`}
          >
            Changer
          </button>
        )}
        <button
          type="submit"
          disabled={isSending || !preview}
          className={`${BUTTON} flex-1 ${
            isSending
              ? 'cursor-wait bg-(--brand-blue) text-white opacity-80'
              : 'bg-(--brand-blue) text-white enabled:hover:bg-(--brand-navy) disabled:bg-zinc-100 disabled:text-zinc-400'
          }`}
        >
          {isSending && (
            <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
          )}
          {isSending ? 'Analyse en cours…' : 'Analyser la carte'}
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-700 ring-1 ring-red-200 ring-inset"
        >
          <AlertIcon />
          <p>{error}</p>
        </div>
      )}
    </form>
  )
}

function UploadIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className="size-8 text-zinc-400"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 16V4m0 0-4 4m4-4 4 4M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"
      />
    </svg>
  )
}

function CameraIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className="size-4"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4 8a2 2 0 0 1 2-2h1.5l1.5-2h6l1.5 2H18a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8Z"
      />
      <circle cx="12" cy="12.5" r="3.5" />
    </svg>
  )
}

function ImageIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className="size-4"
      aria-hidden="true"
    >
      <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
      <circle cx="9" cy="10" r="1.5" />
      <path strokeLinecap="round" strokeLinejoin="round" d="m20.5 16-5-5-9 8.5" />
    </svg>
  )
}

function AlertIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className="mt-px size-5 shrink-0"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path strokeLinecap="round" d="M12 7.5v5m0 3.5v.01" />
    </svg>
  )
}
