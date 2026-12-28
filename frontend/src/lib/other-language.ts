import { createDeviceStore, useDeviceStore } from "@/lib/device-store"
import { isLanguage, type LanguageCode } from "@/lib/languages"

const isCode = (value: unknown): value is LanguageCode =>
  typeof value === "string" && isLanguage(value)
const store = createDeviceStore<LanguageCode>("paisa-vasool-their-language", "hi-IN", isCode)

/** The other person's language, remembered between the shopping tools. Never the player's own. */
export function useOtherLanguage(own: LanguageCode) {
  const saved = useDeviceStore(store)
  const other: LanguageCode = saved !== own ? saved : own === "hi-IN" ? "en-IN" : "hi-IN"
  return [other, (language: LanguageCode) => void store.set(language)] as const
}
