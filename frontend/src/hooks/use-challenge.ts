import { useEffect, useState } from "react"

import { leaderboardApi } from "@/lib/api/leaderboard-api"
import type { Challenge } from "@/types/leaderboard"

/** Today's challenge with the time left counting down, or null while it loads. */
export function useChallenge() {
  const [challenge, setChallenge] = useState<Challenge | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    leaderboardApi
      .challenge(controller.signal)
      .then(setChallenge)
      // The levels can still be played without it
      .catch(() => {})
    const countDown = () =>
      setChallenge(
        (current) => current && { ...current, seconds_left: Math.max(0, current.seconds_left - 60) }
      )
    const timer = setInterval(countDown, 60_000)
    return () => {
      controller.abort()
      clearInterval(timer)
    }
  }, [])

  return challenge
}
