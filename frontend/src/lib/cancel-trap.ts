import { yearCost } from "@/lib/price-change"
import type { CancelMove } from "@/types/tools"

/** The offer in the practice, as the lines in backend/content/cancel_trap say it */
export const offer = { normal: 499, price: 299, months: 3, later: 499, fee: 0 }
export const years = { keep: offer.normal * 12, take: yearCost(offer)! }

export type CancelLine =
  | "opening"
  | "later"
  | "commitment"
  | "fee"
  | "written"
  | "push"
  | "kept"
  | "cancelled"
export type CancelEnding = "cancelled" | "kept"

/** What the player has found out */
export interface Terms {
  later: boolean
  commitment: boolean
  fee: boolean
}
export const nothingKnown: Terms = { later: false, commitment: false, fee: false }

/** What the company does next. A clear "cancel" always works, and questions are answered first. */
export function nextCancelTurn(
  moves: CancelMove[],
  terms: Terms
): { line: CancelLine; terms: Terms; ending: CancelEnding | null } {
  const has = (move: CancelMove) => moves.includes(move)
  if (has("cancels")) return { line: "cancelled", terms, ending: "cancelled" }
  if (has("written")) {
    return { line: "written", terms: { later: true, commitment: true, fee: true }, ending: null }
  }
  const asked = (["later", "commitment", "fee"] as const).filter(has)
  const first = asked.find((name) => !terms[name]) ?? asked[0]
  if (first) return { line: first, terms: { ...terms, [first]: true }, ending: null }
  if (has("accepts")) return { line: "kept", terms, ending: "kept" }
  return { line: "push", terms, ending: null }
}
