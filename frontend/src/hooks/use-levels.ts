import { useEffect, useState } from "react"

import { useLanguage } from "@/hooks/use-language"
import { gameApi } from "@/lib/api/game-api"
import { savedPages } from "@/lib/saved-pages"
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
    let answered = false
    // The saved list shows at once. The server's list then adds this week's scam
    const saved = savedPages(language).then((pages) => {
      if (pages && !left && !answered) setLevels(pages.levels)
      return pages
    })
    loadLevels(language)
      .then((loaded) => {
        answered = true
        if (!left) setLevels(loaded)
      })
      .catch(async () => {
        if (!(await saved) && !left) setLevels("failed")
      })
    return () => {
      left = true
    }
  }, [language])

  return levels
}
