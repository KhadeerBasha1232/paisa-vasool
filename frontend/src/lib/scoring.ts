// These repeat the numbers in backend/app/game/engine.py, only to explain them on screen

/** Percent taken off the score for each hint */
export const HINT_COST = 10

/** The lowest percentage for one, two and three stars */
export const STAR_PERCENT = [25, 60, 90] as const

/** Three stars on a level open its hard mode */
export function hardModeOpen(best: number | undefined) {
  return (best ?? 0) >= STAR_PERCENT[2]
}
