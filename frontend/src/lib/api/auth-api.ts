import { api } from "@/lib/api/api-client"
import { endpoints } from "@/lib/api/endpoints"
import type { Account } from "@/types/account"

export interface Credentials {
  username: string
  password: string
}

export const authApi = {
  me: () => api.get<{ user: Account | null }>(endpoints.me),
  signUp: (body: Credentials) => api.post<Account>(endpoints.signUp, { body }),
  logIn: (body: Credentials) => api.post<Account>(endpoints.logIn, { body }),
  /** The first request waits for a sleeping server, because judges often arrive first */
  openAsJudge: async (code: string) => {
    await api.get(endpoints.health)
    await api.post<void>(endpoints.judge, { body: { code } })
  },
  logOut: () => api.post<void>(endpoints.logOut),
}
