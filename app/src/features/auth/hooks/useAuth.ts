import { useContext } from 'react'
import { AuthContext } from '../context/AuthContext'
import type { AuthState } from '../types'

// Session en cours : le compte connecte (ou null), et les actions login, register, logout.
export function useAuth(): AuthState {
  const auth = useContext(AuthContext)
  if (!auth) throw new Error('useAuth doit etre utilise sous <AuthProvider>.')
  return auth
}
