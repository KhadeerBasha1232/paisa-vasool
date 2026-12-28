import { useCallback } from "react"

import type english from "@/content/checks/en-IN.json"
import { useContentIn } from "@/hooks/use-content"
import { useLanguage } from "@/hooks/use-language"
import type { LanguageCode } from "@/lib/languages"

export type CheckKey = keyof typeof english

/** The words of the small checks, downloaded only where one is shown. Empty until they arrive. */
export function useCheckTexts(other?: LanguageCode) {
  const { language } = useLanguage()
  const texts = useContentIn<Partial<Record<CheckKey, string>>>("checks", other ?? language)
  return useCallback(
    (key: CheckKey, values: Record<string, string | number> = {}) =>
      (texts?.[key] ?? "").replace(/\{(\w+)\}/g, (match, name: string) =>
        name in values ? String(values[name]) : match
      ),
    [texts]
  )
}
