import { useCallback, useEffect, useMemo, useState } from "react"
import type { ReactNode } from "react"

import { LanguageContext, type LanguageContextValue, type TextKey } from "@/hooks/use-language"
import { isPlayable, type PlayableLanguage } from "@/lib/languages"
import en from "@/locales/en-IN.json"
import hi from "@/locales/hi-IN.json"
import te from "@/locales/te-IN.json"

const STORAGE_KEY = "paisa-vasool-language"

const texts: Record<PlayableLanguage, Record<TextKey, string>> = {
  "en-IN": en,
  "hi-IN": hi,
  "te-IN": te,
}

function savedLanguage(): PlayableLanguage {
  const saved = localStorage.getItem(STORAGE_KEY)
  return isPlayable(saved) ? saved : "en-IN"
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState(savedLanguage)

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  const setLanguage = useCallback((next: PlayableLanguage) => {
    localStorage.setItem(STORAGE_KEY, next)
    setLanguageState(next)
  }, [])

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      setLanguage,
      t: (key, values = {}) =>
        texts[language][key].replace(/\{(\w+)\}/g, (match, name: string) =>
          name in values ? String(values[name]) : match
        ),
    }),
    [language, setLanguage]
  )

  return <LanguageContext value={value}>{children}</LanguageContext>
}
