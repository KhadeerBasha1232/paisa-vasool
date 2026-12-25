export type PlayableLanguage = "hi-IN" | "en-IN" | "te-IN"

export interface Language {
  code: string
  /** The language's own name for itself */
  name: string
  english: string
  playable: boolean
}

export const languages: Language[] = [
  { code: "en-IN", name: "English", english: "English", playable: true },
  { code: "hi-IN", name: "हिन्दी", english: "Hindi", playable: true },
  { code: "te-IN", name: "తెలుగు", english: "Telugu", playable: true },
  { code: "bn-IN", name: "বাংলা", english: "Bengali", playable: false },
  { code: "gu-IN", name: "ગુજરાતી", english: "Gujarati", playable: false },
  { code: "kn-IN", name: "ಕನ್ನಡ", english: "Kannada", playable: false },
  { code: "ml-IN", name: "മലയാളം", english: "Malayalam", playable: false },
  { code: "mr-IN", name: "मराठी", english: "Marathi", playable: false },
  { code: "od-IN", name: "ଓଡ଼ିଆ", english: "Odia", playable: false },
  { code: "pa-IN", name: "ਪੰਜਾਬੀ", english: "Punjabi", playable: false },
  { code: "ta-IN", name: "தமிழ்", english: "Tamil", playable: false },
]

export function isPlayable(code: string | null): code is PlayableLanguage {
  return languages.some((item) => item.code === code && item.playable)
}
