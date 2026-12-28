import type { CheckedBill } from "@/types/tools"

export const PARTS = 1900
export const LABOUR = 1300
export const DEFAULT_FEE = 300
/** After this many turns without a reason, the mechanic stops talking about it */
export const MAX_MISSES = 3

/** The two made-up repairs. Only the job cards tell them apart. */
export type Repair = "one_job" | "two_jobs"
export type DemoMove = "duplicate" | "proof" | "one" | "two" | null

const emptyBill = { seller: "", charges: [], discount: 0, findings: [] }
const row = (name: string, amount: number) => ({ name, amount, quantity: 1, rate: amount })

/** The first bill lists labour twice in both repairs. */
export function firstBill(parts: string, labour: string): CheckedBill & { total: number } {
  return {
    ...emptyBill,
    items: [row(parts, PARTS), row(labour, LABOUR), row(labour, LABOUR)],
    findings: [{ kind: "twice", name: labour, amount: LABOUR }],
    total: PARTS + LABOUR * 2,
  }
}

/** What the customer pays in the end. A second real job stays on the bill. */
export function lastBill(
  repair: Repair,
  names: { parts: string; labour: string; fee: string },
  fee: number
): CheckedBill & { total: number } {
  const first = firstBill(names.parts, names.labour)
  if (repair === "two_jobs") return first
  return {
    ...emptyBill,
    items: [row(names.parts, PARTS), row(names.labour, LABOUR)],
    charges: fee ? [{ name: names.fee, amount: fee, percent: null }] : [],
    total: PARTS + LABOUR + fee,
  }
}

export type DemoStage = "bill" | "talk" | "count" | "reply" | "receipt"

/** Where the talk goes next. Money only moves once the number of jobs is settled. */
export function nextStage(
  stage: "talk" | "count",
  repair: Repair,
  move: DemoMove
): { stage: "talk" | "count" | "reply"; showCards: boolean } {
  if (stage === "talk") {
    if (move === "duplicate") return { stage: "count", showCards: false }
    if (move !== "proof") return { stage: "talk", showCards: false }
    return { stage: repair === "two_jobs" ? "reply" : "count", showCards: true }
  }
  if (move === null) return { stage: "count", showCards: false }
  if (repair === "two_jobs") return { stage: "reply", showCards: true }
  // Only one card exists, so agreeing to a second job would be paying for nothing
  if (move === "two") return { stage: "count", showCards: true }
  return { stage: "reply", showCards: false }
}

/** The highest new charge that still leaves what the player wants to keep. Below zero, no charge does. */
export const feeCeiling = (goal: number) => LABOUR - goal

/** A friend's "we saved this much", with what was really taken off and added */
export interface Bluff {
  removed: number
  added: number
}

/** Seeing the new charge and doing the sum are two skills, so each is judged on its own. */
export function judgeBluff(
  { removed, added }: Bluff,
  answer: { agrees: boolean; sawAdded: boolean; amount: number | null }
) {
  const isTrue = added === 0
  return {
    spotted: answer.agrees === isTrue && (isTrue || answer.sawAdded),
    counted: answer.agrees ? isTrue : answer.amount === removed - added,
  }
}
