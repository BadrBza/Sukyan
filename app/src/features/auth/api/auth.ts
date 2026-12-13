import { request } from '../../../shared/lib/apiClient'
import type { LoginInput, RegisterInput, User } from '../types'

// Taille max d'une photo de profil (MAX_AVATAR_SIZE dans engine/src/app/utils/image.py).
export const MAX_AVATAR_SIZE = 2 * 1024 * 1024 // 2 Mo

// La session tient dans deux cookies HttpOnly poses par le backend (jeton d'acces court, jeton
// de renouvellement) : le front ne voit jamais les jetons, il envoie juste les cookies avec
// chaque requete, et apiClient renouvelle tout seul le jeton d'acces quand il expire.

export function login(input: LoginInput): Promise<User> {
  return request<User>('/api/v1/auth/login', { method: 'POST', body: JSON.stringify(input) })
}

// Cree le compte ; le backend connecte directement apres l'inscription.
export function register({ username, email, password, avatar }: RegisterInput): Promise<User> {
  const body = new FormData()
  body.append('username', username)
  body.append('email', email)
  body.append('password', password)
  if (avatar) body.append('avatar', avatar)
  return request<User>('/api/v1/users', { method: 'POST', body })
}

export function logout(): Promise<void> {
  return request<void>('/api/v1/auth/logout', { method: 'POST' })
}

// Compte connecte ; erreur (401) si personne ne l'est.
export function getMe(): Promise<User> {
  return request<User>('/api/v1/users/me')
}
