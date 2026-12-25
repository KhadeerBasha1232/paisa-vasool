import { createContext, use } from "react"

import type { PlayableLanguage } from "@/lib/languages"
import type en from "@/locales/en-IN.json"

export type TextKey = keyof typeof en

export interface LanguageContextValue {
  language: PlayableLanguage
  setLanguage: (language: PlayableLanguage) => void
  /** Looks up interface text and fills in {placeholders} */
  t: (key: TextKey, values?: Record<string, string | number>) => string
}

export const LanguageContext = createContext<LanguageContextValue | null>(null)

export function useLanguage() {
  const value = use(LanguageContext)
  if (!value) throw new Error("useLanguage needs a LanguageProvider")
  return value
}
