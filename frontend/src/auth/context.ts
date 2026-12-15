import { createContext } from 'react'
import type { AuthUser, LoginInput, RegisterInput } from '../api/types'

export interface AuthContextValue {
  user: AuthUser | null
  login: (input: LoginInput) => Promise<AuthUser>
  register: (input: RegisterInput) => Promise<AuthUser>
  /** Client-side only: the backend has no logout endpoint. */
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
