import type { LanguageCode } from "@/lib/languages"

/** A date such as "5 January" in the player's language. `day` is YYYY-MM-DD. */
export function showDay(day: string, language: LanguageCode) {
  // Browsers know Odia as "or"
  return new Date(`${day}T00:00`).toLocaleDateString(language.replace("od-", "or-"), {
    day: "numeric",
    month: "long",
  })
}
