import { useEffect, useState } from "react"
import { toast } from "sonner"

import { useLanguage } from "@/hooks/use-language"
import { gameApi } from "@/lib/api/game-api"
import { errorKey } from "@/lib/error-key"
import { savedPages } from "@/lib/saved-pages"
import type { Briefing } from "@/types/game"

/** The level's text in the current language, or null while it loads. */
export function useBriefing(level: string) {
  const { language, t } = useLanguage()
  const [briefing, setBriefing] = useState<Briefing | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    void savedPages(language).then(async (pages) => {
      const saved = pages?.briefings[level]
      if (signal.aborted) return
      if (saved) {
        setBriefing(saved)
        return
      }
      try {
        const loaded = await gameApi.briefing(level, language, signal)
        setBriefing(loaded)
      } catch (error) {
        if (!signal.aborted) toast.error(t(errorKey(error)))
      }
    })
    return () => controller.abort()
  }, [level, language, t])

  return briefing
}
