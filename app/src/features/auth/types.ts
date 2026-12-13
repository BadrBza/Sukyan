// Miroir de engine/src/app/schemas/ (user/, auth/) : a mettre a jour si un schema Python change.

// Compte renvoye par l'API (UserRead) : jamais le mot de passe.
export interface User {
  id: number
  username: string
  email: string
  created_at: string
  avatar_url: string | null // adresse HTTPS de la photo (Cloudinary), null sans photo
}

// Corps de POST /api/v1/auth/login (LoginInput).
export interface LoginInput {
  email: string
  password: string
}

// Champs de POST /api/v1/users (UserCreate), plus la photo de profil facultative.
export interface RegisterInput {
  username: string
  email: string
  password: string
  avatar: File | null
}

// Ce que le contexte de session donne aux composants (voir useAuth).
export interface AuthState {
  user: User | null // null : personne n'est connecte
  isLoading: boolean // vrai tant qu'on ne sait pas encore si quelqu'un est connecte
  isAnonymous: boolean // sur que personne n'est connecte (chargement fini, pas de compte)
  login: (input: LoginInput) => Promise<void>
  register: (input: RegisterInput) => Promise<void>
  logout: () => Promise<void>
}
