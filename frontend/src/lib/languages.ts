export interface Language {
  code: string
  /** The language's own name for itself */
  name: string
  english: string
  /** Not checked by a fluent speaker yet */
  beta?: boolean
}

export const languages = [
  { code: "en-IN", name: "English", english: "English" },
  { code: "hi-IN", name: "हिन्दी", english: "Hindi" },
  { code: "te-IN", name: "తెలుగు", english: "Telugu", beta: true },
  { code: "bn-IN", name: "বাংলা", english: "Bengali", beta: true },
  { code: "gu-IN", name: "ગુજરાતી", english: "Gujarati", beta: true },
  { code: "kn-IN", name: "ಕನ್ನಡ", english: "Kannada", beta: true },
  { code: "ml-IN", name: "മലയാളം", english: "Malayalam", beta: true },
  { code: "mr-IN", name: "मराठी", english: "Marathi", beta: true },
  { code: "od-IN", name: "ଓଡ଼ିଆ", english: "Odia", beta: true },
  { code: "pa-IN", name: "ਪੰਜਾਬੀ", english: "Punjabi", beta: true },
  { code: "ta-IN", name: "தமிழ்", english: "Tamil", beta: true },
] as const satisfies readonly Language[]

export function isBeta(language: Language): boolean {
  return language.beta ?? false
}

export type LanguageCode = (typeof languages)[number]["code"]

/** The code browsers and screen readers know. Sarvam calls Odia "od", the standard is "or". */
export function pageLanguage(code: LanguageCode): string {
  return code === "od-IN" ? "or-IN" : code
}

export function isLanguage(code: string | null): code is LanguageCode {
  return languages.some((item) => item.code === code)
}
