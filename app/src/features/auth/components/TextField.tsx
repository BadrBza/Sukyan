import { useId, type InputHTMLAttributes } from 'react'
import { INPUT, LABEL } from '../../../shared/ui/styles'

export interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  hint?: string // aide affichee sous le champ
}

// Champ de formulaire avec son libelle (et une aide facultative). Les autres props (type,
// required, minLength...) vont directement a l'<input>.
export function TextField({ label, hint, ...inputProps }: TextFieldProps) {
  const id = useId()
  const hintId = `${id}-hint`
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={LABEL}>
        {label}
      </label>
      <input
        id={id}
        aria-describedby={hint ? hintId : undefined}
        className={INPUT}
        {...inputProps}
      />
      {hint && (
        <p id={hintId} className="text-xs text-zinc-500">
          {hint}
        </p>
      )}
    </div>
  )
}
