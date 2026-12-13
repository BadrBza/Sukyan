import { useEffect, useMemo, useState, type ReactNode } from 'react'
import * as authApi from '../api/auth'
import type { AuthState, User } from '../types'
import { AuthContext } from './AuthContext'

// Au chargement de l'app, demande au backend qui est connecte (d'apres le cookie), puis garde
// le compte a jour apres connexion, inscription et deconnexion.
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    authApi
      .getMe()
      .then(setUser)
      .catch(() => setUser(null)) // 401 : personne n'est connecte
      .finally(() => setIsLoading(false))
  }, [])

  const value = useMemo<AuthState>(
    () => ({
      user,
      isLoading,
      isAnonymous: !isLoading && !user,
      login: async (input) => setUser(await authApi.login(input)),
      register: async (input) => setUser(await authApi.register(input)),
      logout: async () => {
        await authApi.logout()
        setUser(null)
      },
    }),
    [user, isLoading],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
