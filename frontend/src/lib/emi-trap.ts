import { emiCost } from "@/lib/emi"
import type { EmiFigures, TrapMove } from "@/types/tools"

const PRICE = 30_000

/** The two plans of the practice, as the salesperson says them in backend/content/emi_trap */
export const plans = {
  first: { price: PRICE, monthly: 2_900, months: 12, fee: 999, down: 0 },
  second: { price: PRICE, monthly: 2_400, months: 18, fee: 999, down: 0 },
} satisfies Record<string, EmiFigures>

export const totals = {
  first: emiCost(plans.first)!.total,
  second: emiCost(plans.second)!.total,
}

export type TrapLine =
  | "opening"
  | "switch"
  | "months"
  | "terms"
  | "written"
  | "push"
  | "shorter"
  | "bye"
  | "packed"
export type TrapEnding = "walked" | "back" | "bought"

export interface TrapTurn {
  line: TrapLine
  /** The number of months has been said */
  known: boolean
  ending: TrapEnding | null
}

/** What the salesperson does next. Only a clear yes, with nothing else asked, buys the phone. */
export function nextTrapTurn(moves: TrapMove[], known: boolean): TrapTurn {
  const has = (move: TrapMove) => moves.includes(move)
  if (has("shorter")) return { line: "shorter", known, ending: "back" }
  if (has("written")) return { line: "written", known: true, ending: null }
  if (has("months") && !known) return { line: "months", known: true, ending: null }
  if (has("declines")) return { line: "bye", known, ending: "walked" }
  if (has("months")) return { line: "months", known, ending: null }
  if (has("fee") || has("down")) return { line: "terms", known, ending: null }
  if (has("accepts")) return { line: "packed", known, ending: "bought" }
  return { line: "push", known, ending: null }
}
