import { useState, type SubmitEvent } from 'react'
import { useSubmit } from '../../../shared/hooks/useSubmit'
import { FormAlert } from '../../../shared/ui/FormAlert'
import { SubmitButton } from '../../../shared/ui/SubmitButton'
import { useAuth } from '../hooks/useAuth'
import { PasswordField } from './PasswordField'
import { TextField } from './TextField'

// Connexion par email et mot de passe. Une fois connecte, la page redirige (voir LoginPage).
export function LoginForm() {
  const { login } = useAuth()
  const { run, isSending, error } = useSubmit()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    void run(() => login({ email, password }))
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <TextField
        label="Email"
        type="email"
        autoComplete="email"
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
      />
      <PasswordField
        label="Mot de passe"
        autoComplete="current-password"
        required
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
      <SubmitButton
        isSending={isSending}
        label="Se connecter"
        sendingLabel="Connexion…"
        className="mt-1 w-full"
      />
      {error && <FormAlert message={error} />}
    </form>
  )
}
