import type { ReactNode } from 'react'
import { BUTTON, PRIMARY } from './styles'

export interface SubmitButtonProps {
  isSending: boolean
  label: string
  sendingLabel: string // ex. "Connexion…", affiche avec un spinner pendant l'envoi
  sendingIcon?: ReactNode // remplace le spinner pendant l'envoi (ex. Pokeball du scan)
  disabled?: boolean // en plus de pendant l'envoi (ex. aucune photo choisie)
  className?: string // largeur, marges
}

// Bouton d'envoi d'un formulaire (scan, connexion, inscription), avec un spinner pendant l'envoi.
export function SubmitButton({
  isSending,
  label,
  sendingLabel,
  sendingIcon,
  disabled = false,
  className = '',
}: SubmitButtonProps) {
  return (
    <button
      type="submit"
      disabled={isSending || disabled}
      // Pendant l'envoi, pas de PRIMARY : son style "desactive" (gris) l'emporterait sur le bleu.
      // cursor-wait! : le "!" passe devant le curseur interdit des boutons desactives (BUTTON).
      className={`${BUTTON} ${className} ${isSending ? 'cursor-wait! bg-(--brand-blue) text-white opacity-80' : PRIMARY}`}
    >
      {isSending &&
        (sendingIcon ?? (
          <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
        ))}
      {isSending ? sendingLabel : label}
    </button>
  )
}
