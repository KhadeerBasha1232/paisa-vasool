import { useCallback, useEffect, useMemo, useState } from "react"
import type { ReactNode } from "react"
import { toast } from "sonner"

import { LanguageContext, type LanguageContextValue, type TextKey } from "@/hooks/use-language"
import { isLanguage, pageLanguage, type LanguageCode } from "@/lib/languages"
import english from "@/locales/en-IN.json"

const STORAGE_KEY = "paisa-vasool-language"

type Texts = Partial<Record<TextKey, string>>

// Each language is downloaded only when someone chooses it
const files = import.meta.glob<Texts>("../locales/*.json", { import: "default" })

function savedLanguage(): LanguageCode {
  const saved = localStorage.getItem(STORAGE_KEY)
  return isLanguage(saved) ? saved : "en-IN"
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [wanted, setWanted] = useState(savedLanguage)
  // The text and its language change together, so the two never disagree on screen
  const [current, setCurrent] = useState<{ language: LanguageCode; texts: Texts } | null>(
    wanted === "en-IN" ? { language: wanted, texts: english } : null
  )

  useEffect(() => {
    let active = true
    files[`../locales/${wanted}.json`]()
      .then((texts) => active && setCurrent({ language: wanted, texts }))
      .catch(() => {
        if (!active) return
        setCurrent((shown) => shown ?? { language: "en-IN", texts: english })
        toast.error("That language couldn't be loaded. Please try again.")
      })
    return () => {
      active = false
    }
  }, [wanted])

  useEffect(() => {
    if (current) document.documentElement.lang = pageLanguage(current.language)
  }, [current])

  const setLanguage = useCallback((next: LanguageCode) => {
    localStorage.setItem(STORAGE_KEY, next)
    setWanted(next)
  }, [])

  const value = useMemo<LanguageContextValue | null>(
    () =>
      current && {
        language: current.language,
        setLanguage,
        t: (key, values = {}) =>
          (current.texts[key] ?? english[key]).replace(/\{(\w+)\}/g, (match, name: string) =>
            name in values ? String(values[name]) : match
          ),
      },
    [current, setLanguage]
  )

  return value && <LanguageContext value={value}>{children}</LanguageContext>
}
