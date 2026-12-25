import { useEffect, useState } from "react"

import { useAuth } from "@/hooks/use-auth"
import { leaderboardApi } from "@/lib/api/leaderboard-api"
import type { Leaderboard } from "@/types/leaderboard"

/** Both tables. Null while loading, and "failed" if that didn't work. */
export function useLeaderboard(): Leaderboard | "failed" | null {
  const points = useAuth().account?.points
  const [tables, setTables] = useState<Leaderboard | "failed" | null>(null)

  // Loads again when the player logs in or their points change
  useEffect(() => {
    const controller = new AbortController()
    leaderboardApi
      .tables(controller.signal)
      .then(setTables)
      .catch(() => {
        if (!controller.signal.aborted) setTables("failed")
      })
    return () => controller.abort()
  }, [points])

  return tables
}
