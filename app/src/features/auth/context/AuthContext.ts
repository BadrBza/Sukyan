import { createContext } from 'react'
import type { AuthState } from '../types'

// Session partagee par toute l'app (fournie par AuthProvider, lue avec useAuth).
export const AuthContext = createContext<AuthState | null>(null)
