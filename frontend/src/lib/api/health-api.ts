import { api } from "@/lib/api/api-client"
import { endpoints } from "@/lib/api/endpoints"
import type { Health } from "@/types/health"

export const healthApi = {
  get: (signal?: AbortSignal) => api.get<Health>(endpoints.health, { signal }),
}
