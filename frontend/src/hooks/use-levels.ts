import { useEffect, useState } from "react"

import { useLanguage } from "@/hooks/use-language"
import { gameApi } from "@/lib/api/game-api"
import type { LevelCard } from "@/types/game"

/** Several parts of a page show the levels, so each language is asked for once */
const requests = new Map<string, Promise<LevelCard[]>>()

function loadLevels(language: string) {
  let request = requests.get(language)
  if (!request) {
    request = gameApi.levels(language)
    requests.set(language, request)
    request.catch(() => requests.delete(language))
  }
  return request
}

/** Every level in the current language. Null while loading, and "failed" if that didn't work. */
export function useLevels(): LevelCard[] | "failed" | null {
  const { language } = useLanguage()
  const [levels, setLevels] = useState<LevelCard[] | "failed" | null>(null)

  useEffect(() => {
    let left = false
    loadLevels(language)
      .then((loaded) => !left && setLevels(loaded))
      .catch(() => !left && setLevels("failed"))
    return () => {
      left = true
    }
  }, [language])

  return levels
}
