import type { Briefing, LevelCard } from "@/types/game"

interface SavedPages {
  levels: LevelCard[]
  briefings: Record<string, Briefing | undefined>
}

const requests = new Map<string, Promise<SavedPages | null>>()

/**
 * The level list and briefings as files, written by `npm run pages`.
 * They open at once, even while the free server is still waking up.
 */
export function savedPages(language: string) {
  let request = requests.get(language)
  if (!request) {
    request = fetch(`/data/${language}.json`)
      .then((response) => (response.ok ? (response.json() as Promise<SavedPages>) : null))
      .catch(() => null)
    requests.set(language, request)
  }
  return request
}
