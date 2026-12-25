import { createContext, use } from "react"

import type { Credentials } from "@/lib/api/auth-api"
import type { Account } from "@/types/account"

export interface AuthContextValue {
  /** Null for guests */
  account: Account | null
  /** True until we know whether someone is logged in */
  loading: boolean
  logIn: (credentials: Credentials) => Promise<void>
  signUp: (credentials: Credentials) => Promise<void>
  logOut: () => Promise<void>
  /** Loads the latest totals, for example after a game */
  refresh: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth() {
  const value = use(AuthContext)
  if (!value) throw new Error("useAuth needs an AuthProvider")
  return value
}
