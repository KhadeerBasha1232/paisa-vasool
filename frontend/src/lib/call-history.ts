import { createDeviceStore, useDeviceStore } from "@/lib/device-store"
import type { GameResult, Skill } from "@/types/game"

/** One finished call, as numbers and the player's best line. Kept only on this device. */
export interface PastCall {
  level: string
  at: number
  outcome: GameResult["outcome"]
  percent: number
  gained: number
  skills: Partial<Record<Skill, { won: number; possible: number }>>
  /** The line that won the most */
  line: string
  pause: number | null
}

/** The first call is always kept, because the latest one is compared with it */
const MAX_CALLS = 60

const isList = (value: unknown): value is PastCall[] => Array.isArray(value)
const store = createDeviceStore<PastCall[]>("paisa-vasool-calls", [], isList)

function bestLine({ used }: GameResult) {
  return used.reduce(
    (best, move) => (Math.abs(move.effect) > best.effect && move.quote
      ? { effect: Math.abs(move.effect), quote: move.quote }
      : best),
    { effect: 0, quote: "" }
  ).quote
}

/** A result good or bad enough for the character to remember */
const WELL_DONE = 60
const POOR = 25

export const callHistory = {
  /** What the character remembers. Scammers and rehearsals remember nothing. */
  lastMeeting: (level: string) => {
    const last = store.get().findLast((call) => call.level === level)
    if (!last || !Object.keys(last.skills).length) return null
    if (last.percent >= WELL_DONE) return "won"
    return last.percent < POOR ? "lost" : null
  },
  /** Oldest first */
  get: store.get,
  add: (level: string, result: GameResult) => {
    const calls = [
      ...store.get(),
      {
        level,
        at: Date.now(),
        outcome: result.outcome,
        percent: result.percent,
        gained: result.gained,
        skills: result.style?.skills ?? {},
        line: bestLine(result),
        pause: result.speaking?.pause_before_amount ?? null,
      },
    ]
    store.set(calls.length > MAX_CALLS ? [calls[0], ...calls.slice(1 - MAX_CALLS)] : calls)
  },
}

export function useCallHistory() {
  return useDeviceStore(store)
}
