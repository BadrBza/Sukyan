import { useId, type InputHTMLAttributes, type ReactNode } from 'react'
import { INPUT, LABEL } from '../../../shared/ui/styles'

export interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  hint?: string // aide affichee sous le champ
  trailing?: ReactNode // bouton place a droite, dans le champ (ex. afficher le mot de passe)
}

// Champ de formulaire avec son libelle (et une aide facultative). Les autres props (type,
// required, minLength...) vont directement a l'<input>.
export function TextField({ label, hint, trailing, className, ...inputProps }: TextFieldProps) {
  const id = useId()
  const hintId = `${id}-hint`
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={LABEL}>
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          aria-describedby={hint ? hintId : undefined}
          {...inputProps}
          className={`${INPUT} ${trailing ? 'pr-11' : ''} ${className ?? ''}`}
        />
        {trailing && <div className="absolute inset-y-0 right-0 flex items-center">{trailing}</div>}
      </div>
      {hint && (
        <p id={hintId} className="text-xs text-zinc-500">
          {hint}
        </p>
      )}
    </div>
  )
}
