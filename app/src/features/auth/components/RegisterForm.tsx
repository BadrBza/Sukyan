import { useState, type SubmitEvent } from 'react'
import { useSubmit } from '../../../shared/hooks/useSubmit'
import { checkImage } from '../../../shared/lib/image'
import { FormAlert } from '../../../shared/ui/FormAlert'
import { SubmitButton } from '../../../shared/ui/SubmitButton'
import { MAX_AVATAR_SIZE } from '../api/auth'
import { useAuth } from '../hooks/useAuth'
import { AvatarPicker } from './AvatarPicker'
import { PasswordField } from './PasswordField'
import { TextField } from './TextField'

// Inscription : pseudo, email, mot de passe et photo de profil facultative. Les regles sont
// celles du backend (UserCreate) ; le navigateur les verifie avant l'envoi. Le backend connecte
// directement apres l'inscription, et la page redirige (voir RegisterPage).
export function RegisterForm() {
  const { register } = useAuth()
  const { run, isSending, error, setError } = useSubmit()
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [avatar, setAvatar] = useState<File | null>(null)

  function selectAvatar(file: File | null) {
    const problem = file && checkImage(file, MAX_AVATAR_SIZE)
    setError(problem)
    setAvatar(problem ? null : file)
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    void run(() => register({ username, email, password, avatar }))
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <AvatarPicker file={avatar} disabled={isSending} onChange={selectAvatar} />
      <TextField
        label="Pseudo"
        autoComplete="username"
        required
        minLength={3}
        maxLength={30}
        pattern="[A-Za-z0-9_.\-]+"
        title="Lettres, chiffres, _ . et - uniquement"
        hint="3 à 30 caractères : lettres, chiffres, _ . -"
        value={username}
        onChange={(event) => setUsername(event.target.value)}
      />
      <TextField
        label="Email"
        type="email"
        autoComplete="email"
        required
        maxLength={255}
        value={email}
        onChange={(event) => setEmail(event.target.value)}
      />
      <PasswordField
        label="Mot de passe"
        autoComplete="new-password"
        required
        minLength={8}
        maxLength={128}
        hint="8 caractères minimum"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
      <SubmitButton
        isSending={isSending}
        label="Créer mon compte"
        sendingLabel="Création…"
        className="mt-1 w-full"
      />
      {error && <FormAlert message={error} />}
    </form>
  )
}
