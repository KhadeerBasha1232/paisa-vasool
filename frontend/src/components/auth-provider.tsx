import { useCallback, useEffect, useMemo, useState } from "react"
import type { ReactNode } from "react"
import { toast } from "sonner"

import { AuthContext, type AuthContextValue } from "@/hooks/use-auth"
import { useLanguage } from "@/hooks/use-language"
import { authApi } from "@/lib/api/auth-api"
import { gameApi } from "@/lib/api/game-api"
import { pendingScore } from "@/lib/pending-score"
import type { Account } from "@/types/account"

export function AuthProvider({ children }: { children: ReactNode }) {
  const { t } = useLanguage()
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

  /** Shows the account, and adds the score of a game that was just played as a guest. */
  const enter = useCallback(
    (user: Account) => {
      setAccount(user)
      const gameId = pendingScore.take()
      if (!gameId) return
      gameApi
        .claim(gameId)
        .then(() => {
          toast.success(t("claimed"))
          refresh()
        })
        // Scores can only be claimed for a short while, and the account works either way
        .catch(() => {})
    },
    [refresh, t]
  )

  const value = useMemo<AuthContextValue>(
    () => ({
      account,
      loading,
      refresh,
      logIn: async (credentials) => enter(await authApi.logIn(credentials)),
      signUp: async (credentials) => enter(await authApi.signUp(credentials)),
      logOut: async () => {
        await authApi.logOut()
        setAccount(null)
      },
    }),
    [account, enter, loading, refresh]
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
