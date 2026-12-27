import type { LanguageCode } from "@/lib/languages"

/** Languages that can be mixed in one call. The same pairs as in backend/app/api/games.py */
export const mixedWith: Partial<Record<LanguageCode, LanguageCode>> = {
  "te-IN": "hi-IN",
  "hi-IN": "te-IN",
}
/** The level where the character can answer in another language */
export const MIXED_LEVEL = "landlord"
