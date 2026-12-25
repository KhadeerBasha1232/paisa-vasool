import { useEffect, useState } from "react"

import { useLanguage } from "@/hooks/use-language"
import { gameApi } from "@/lib/api/game-api"
import type { LevelCard } from "@/types/game"

/** Every level in the current language. Null while loading, and "failed" if that didn't work. */
export function useLevels(): LevelCard[] | "failed" | null {
  const { language } = useLanguage()
  const [levels, setLevels] = useState<LevelCard[] | "failed" | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    gameApi
      .levels(language, controller.signal)
      .then(setLevels)
      .catch(() => {
        if (!controller.signal.aborted) setLevels("failed")
      })
    return () => controller.abort()
  }, [language])

  return levels
}
