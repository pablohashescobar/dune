import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { setUnauthorizedHandler } from '../api/client'
import { authApi } from '../api/endpoints'
import type { AuthUser, LoginInput, RegisterInput } from '../api/types'
import { AuthContext, type AuthContextValue } from './context'
import { loadUser, saveUser } from './storage'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => loadUser())

  const update = useCallback((next: AuthUser | null) => {
    saveUser(next)
    setUser(next)
  }, [])

  // Any 401 from the API means the cookie is missing or invalid: treat as logged out.
  useEffect(() => {
    setUnauthorizedHandler(() => update(null))
    return () => setUnauthorizedHandler(null)
  }, [update])

  const login = useCallback(
    async (input: LoginInput) => {
      const authUser = await authApi.login(input)
      update(authUser)
      return authUser
    },
    [update],
  )

  const register = useCallback(
    async (input: RegisterInput) => {
      const authUser = await authApi.register(input)
      update(authUser)
      return authUser
    },
    [update],
  )

  const logout = useCallback(() => update(null), [update])

  const value = useMemo<AuthContextValue>(
    () => ({ user, login, register, logout }),
    [user, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
