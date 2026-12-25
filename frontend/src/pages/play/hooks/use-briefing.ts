import { useEffect, useState } from "react"
import { toast } from "sonner"

import { useLanguage } from "@/hooks/use-language"
import { getErrorMessage } from "@/lib/api/api-error"
import { gameApi } from "@/lib/api/game-api"
import type { Briefing } from "@/types/game"

/** The level's text in the current language, or null while it loads. */
export function useBriefing(level: string) {
  const { language } = useLanguage()
  const [briefing, setBriefing] = useState<Briefing | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    gameApi
      .briefing(level, language, controller.signal)
      .then(setBriefing)
      .catch((error: unknown) => {
        if (!controller.signal.aborted) toast.error(getErrorMessage(error))
      })
    return () => controller.abort()
  }, [level, language])

  return briefing
}
