import { api } from "@/lib/api/api-client"
import { endpoints } from "@/lib/api/endpoints"
import type { Challenge, Leaderboard } from "@/types/leaderboard"

export const leaderboardApi = {
  challenge: (signal?: AbortSignal) => api.get<Challenge>(endpoints.challenge, { signal }),
  tables: (signal?: AbortSignal) => api.get<Leaderboard>(endpoints.leaderboard, { signal }),
}
