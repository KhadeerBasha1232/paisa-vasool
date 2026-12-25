import { useCallback, useEffect, useMemo, useState } from "react"
import type { ReactNode } from "react"

import { AuthContext, type AuthContextValue } from "@/hooks/use-auth"
import { authApi } from "@/lib/api/auth-api"
import type { Account } from "@/types/account"

export function AuthProvider({ children }: { children: ReactNode }) {
  const [account, setAccount] = useState<Account | null>(null)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(() => {
    authApi
      .me()
      .then(({ user }) => setAccount(user))
      // Guests can play without the account server, so this stays quiet
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  useEffect(refresh, [refresh])

  const value = useMemo<AuthContextValue>(
    () => ({
      account,
      loading,
      refresh,
      logIn: async (credentials) => setAccount(await authApi.logIn(credentials)),
      signUp: async (credentials) => setAccount(await authApi.signUp(credentials)),
      logOut: async () => {
        await authApi.logOut()
        setAccount(null)
      },
    }),
    [account, loading, refresh]
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
