import { useRef, useState, type DragEvent, type SubmitEvent } from 'react'
import { Pokeball } from '../../../shared/components/Pokeball'
import { imageHint } from '../../../shared/lib/image'
import { FormAlert } from '../../../shared/ui/FormAlert'
import { HiddenImageInput } from '../../../shared/ui/HiddenImageInput'
import { BUTTON, PANEL, SECONDARY } from '../../../shared/ui/styles'
import { SubmitButton } from '../../../shared/ui/SubmitButton'
import { MAX_IMAGE_SIZE } from '../api/scan'
import type { ScanFormProps } from '../types'

// Ecran de Pokedex, pour la zone de photo et son apercu : fond blanc a fines lignes horizontales
// bleu nuit tres legeres, bord fin et ombre pleine comme les boites de dialogue des jeux. La
// couleur du bord depend de l'etat (photo glissee au-dessus ou non).
const SCREEN =
  'rounded-2xl border-2 bg-white bg-[linear-gradient(rgb(0_58_112/0.05)_1px,transparent_1px)] bg-size-[100%_4px] shadow-[0_2px_0_0_var(--brand-navy)] transition'

// Pokeball qui hesite (keyframe pokeball-shake), en boucle : photo glissee au-dessus de la zone,
// analyse en cours. motion-safe : immobile si le systeme demande moins d'animations.
const SHAKE_LOOP = 'origin-bottom motion-safe:animate-[pokeball-shake_1.2s_ease-in-out_infinite]'

// Choix de la photo (clic, glisser-deposer ou appareil photo sur mobile), apercu, bouton
// d'analyse et message d'erreur. DA Pokemon : la zone est l'ecran d'un Pokedex qui vise une
// carte, et la Pokeball tremble pendant l'analyse, comme une capture.
export function ScanForm({
  preview,
  previewAlt,
  onPreviewError,
  isSending,
  error,
  onImageChange,
  onSubmit,
}: ScanFormProps) {
  const galleryRef = useRef<HTMLInputElement>(null)
  const cameraRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)

  const openGallery = () => galleryRef.current?.click()
  const openCamera = () => cameraRef.current?.click()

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
          className={`${SCREEN} flex justify-center p-4 sm:p-5 ${
            isDragging ? 'border-(--brand-blue)' : 'border-(--brand-navy)'
          }`}
        >
          {/* La photo dans le viseur ; pendant l'analyse, un rayon bleu clair la parcourt. */}
          <div className="relative p-2">
            <ViewfinderCorners active={isDragging} />
            <div className="relative overflow-hidden rounded-lg">
              <img
                src={preview}
                alt={previewAlt}
                onError={onPreviewError}
                className={`max-h-80 transition sm:max-h-96 ${isSending ? 'opacity-60' : ''}`}
              />
              {isSending && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 h-0.5 animate-[scan-line_1.4s_ease-in-out_infinite_alternate] bg-(--brand-blue-light) shadow-[0_0_12px_2px_var(--brand-blue-light)] motion-reduce:hidden"
                />
              )}
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={openGallery}
          {...dragProps}
          className={`group ${SCREEN} flex min-h-40 w-full cursor-pointer flex-col items-center justify-center gap-4 p-6 text-center text-(--brand-navy) outline-offset-2 outline-(--brand-blue) focus-visible:outline-2 sm:min-h-72 ${
            isDragging ? 'border-(--brand-blue)' : 'border-(--brand-navy)'
          }`}
        >
          {/* Cible au format d'une carte : ou et comment la cadrer. La Pokeball tremble une fois
              au survol, en boucle quand une photo est glissee au-dessus. */}
          <span className="relative flex aspect-[63/88] w-24 items-center justify-center sm:w-36">
            <ViewfinderCorners active={isDragging} />
            <Pokeball
              className={`size-12 sm:size-14 ${
                isDragging
                  ? SHAKE_LOOP
                  : 'origin-bottom group-hover:motion-safe:animate-[pokeball-shake_1.2s_ease-in-out]'
              }`}
            />
          </span>
          <span className="flex flex-col gap-1">
            <span className="text-sm">
              <span className="hidden sm:inline">Glisse une photo ici ou </span>
              <span className="font-semibold text-(--brand-blue)">
                <span className="sm:hidden">Choisis une photo</span>
                <span className="hidden sm:inline">parcours tes fichiers</span>
              </span>
            </span>
            <span className="text-xs text-zinc-500">{imageHint(MAX_IMAGE_SIZE)}</span>
          </span>
        </button>
      )}

      <HiddenImageInput ref={galleryRef} onFileChange={onImageChange} disabled={isSending} />
      <HiddenImageInput
        ref={cameraRef}
        capture="environment"
        onFileChange={onImageChange}
        disabled={isSending}
      />

      {/* Sans photo, sur mobile : l'appareil photo directement (la zone au-dessus ouvre la
          galerie). */}
      {!preview && (
        <button
          type="button"
          onClick={openCamera}
          className={`${BUTTON} ${SECONDARY} w-full sm:hidden`}
        >
          <CameraIcon />
          Appareil photo
        </button>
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
        <SubmitButton
          isSending={isSending}
          disabled={!preview}
          label="Analyser la carte"
          sendingLabel="Analyse en cours…"
          sendingIcon={<Pokeball className={`size-5 ${SHAKE_LOOP}`} />}
          className="flex-1"
        />
      </div>

      {error && <FormAlert message={error} />}
    </form>
  )
}

// Les quatre coins d'un viseur, aux angles du parent (qui doit etre en position relative).
const CORNERS = [
  'top-0 left-0 rounded-tl-lg border-t-[3px] border-l-[3px]',
  'top-0 right-0 rounded-tr-lg border-t-[3px] border-r-[3px]',
  'bottom-0 left-0 rounded-bl-lg border-b-[3px] border-l-[3px]',
  'right-0 bottom-0 rounded-br-lg border-r-[3px] border-b-[3px]',
]

// Coins de viseur en bleu ; plus longs et bleu nuit quand une photo est glissee au-dessus.
function ViewfinderCorners({ active }: { active: boolean }) {
  const look = active ? 'size-7 border-(--brand-navy)' : 'size-5 border-(--brand-blue)'
  return CORNERS.map((corner) => (
    <span
      key={corner}
      aria-hidden="true"
      className={`pointer-events-none absolute transition-all ${corner} ${look}`}
    />
  ))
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
