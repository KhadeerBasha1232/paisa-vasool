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
  logOut: () => api.post<void>(endpoints.logOut),
}
