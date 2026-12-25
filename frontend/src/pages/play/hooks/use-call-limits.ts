import { useEffect, useState } from "react"

import { useAuth } from "@/hooks/use-auth"
import { gameApi } from "@/lib/api/game-api"
import type { CallLimits } from "@/types/limits"

/** How many calls are left today, or null while loading. Changes when someone logs in or out. */
export function useCallLimits() {
  const { account, loading } = useAuth()
  const username = account?.username
  const [limits, setLimits] = useState<CallLimits | null>(null)

  useEffect(() => {
    if (loading) return
    const controller = new AbortController()
    gameApi
      .limits(controller.signal)
      .then(setLimits)
      // The server still checks the limit when a call starts
      .catch(() => {})
    return () => controller.abort()
  }, [loading, username])

  return limits
}
