import { paths } from "@/routes/paths"

export interface Challenger {
  /** Empty when they weren't logged in */
  name: string
  percent: number
}

const MAX_NAME_LENGTH = 20

/** An address that opens a level with "beat my score" on top. */
export function beatLink(level: string, percent: number, name?: string) {
  const query = new URLSearchParams({ beat: String(percent) })
  if (name) query.set("from", name)
  return `${window.location.origin}${paths.briefing(level)}?${query}`
}

/** Anyone can edit an address, so only a sensible score and a plain name get through. */
export function readChallenge(query: URLSearchParams): Challenger | null {
  const percent = Number(query.get("beat"))
  if (!Number.isInteger(percent) || percent < 1 || percent > 100) return null
  const name = (query.get("from") ?? "").replace(/[^\p{L}\p{M}\p{N}_ .-]/gu, "").trim()
  return { name: name.slice(0, MAX_NAME_LENGTH), percent }
}
