import { useId, useState, type ChangeEvent, type DragEvent, type SubmitEvent } from 'react'
import { ACCEPTED_IMAGE_TYPES } from '../api/scan'
import type { ScanFormProps } from '../types'

// Choix de la photo (clic ou glisser-deposer), apercu, puis bouton d'analyse.
export function ScanForm({ preview, isSending, onImageChange, onSubmit }: ScanFormProps) {
  const inputId = useId()
  const [isDragging, setIsDragging] = useState(false)

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onImageChange(event.target.files?.[0] ?? null)
    event.target.value = '' // permet de rechoisir le meme fichier
  }

  function handleDragOver(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault() // sans ca, le navigateur ouvre le fichier depose
    setIsDragging(true)
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault()
    setIsDragging(false)
    const file = event.dataTransfer.files[0]
    if (file && !isSending) onImageChange(file)
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    onSubmit()
  }

  const zoneStyle = isDragging
    ? 'border-indigo-500 bg-indigo-50'
    : preview
      ? 'border-transparent bg-zinc-50'
      : 'border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50'

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm"
    >
      <label
        htmlFor={inputId}
        onDragOver={handleDragOver}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`flex min-h-80 cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-6 text-center transition ${zoneStyle}`}
      >
        {preview ? (
          <img src={preview} alt="Carte choisie" className="max-h-96 rounded-lg shadow-md" />
        ) : (
          <>
            <span className="grid size-12 place-items-center rounded-full bg-indigo-50 text-indigo-600">
              <UploadIcon />
            </span>
            <span className="text-sm text-zinc-600">
              Glisse une photo ici ou{' '}
              <span className="font-medium text-indigo-600">clique pour choisir</span>
            </span>
            <span className="text-xs text-zinc-400">JPEG, PNG ou WebP · 10 Mo maximum</span>
          </>
        )}
      </label>
      <input
        id={inputId}
        type="file"
        accept={ACCEPTED_IMAGE_TYPES.join(',')}
        onChange={handleChange}
        disabled={isSending}
        className="hidden"
      />

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <button
          type="submit"
          disabled={isSending || !preview}
          className="w-full cursor-pointer rounded-full bg-indigo-600 px-5 py-2.5 font-medium whitespace-nowrap text-white shadow-sm transition enabled:hover:bg-indigo-700 disabled:cursor-not-allowed sm:flex-1 disabled:bg-zinc-200 disabled:text-zinc-400 disabled:shadow-none"
        >
          {isSending ? 'Analyse en cours…' : 'Analyser la carte'}
        </button>
        {preview && !isSending && (
          <label
            htmlFor={inputId}
            className="cursor-pointer rounded-full px-4 py-2.5 text-center text-sm font-medium whitespace-nowrap text-zinc-600 transition hover:bg-zinc-100"
          >
            Changer d'image
          </label>
        )}
      </div>
    </form>
  )
}

function UploadIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-6">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 16V4m0 0-4 4m4-4 4 4M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"
      />
    </svg>
  )
}
