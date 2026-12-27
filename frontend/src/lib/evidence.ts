import { toPaise, toRupees } from "@/lib/paise"
import type { Claim } from "@/types/tools"

export type Decision = "agreed" | "refused" | "unsure"

/** An amount that came up after the quote. It counts only once the player says they agreed. */
export interface Change {
  id: string
  item: string
  amount: number | null
  decision: Decision | null
  /** The words it came from. Null when the player added it by hand. */
  claim: Claim | null
}

const plain = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, "")
const isSame = (one: Claim, other: Claim) =>
  one.kind === other.kind && plain(one.quote) === plain(other.quote)

/** Adds newly read statements, leaving out any that were read before. */
export function addClaims(old: Claim[], found: Claim[], newId: () => string) {
  const fresh = found.filter((claim) => !old.some((one) => isSame(one, claim)))
  return [...old, ...fresh.map((claim) => ({ ...claim, id: newId() }))]
}

/** The statements that name an extra amount. "Yes, 500 is fine" is about the same 500. */
export function asksIn(claims: Claim[]) {
  const offered = claims.filter(({ kind, amount }) => kind === "offered" && amount !== null)
  const others = claims.filter(
    ({ kind, amount }) =>
      ["accepted", "refused", "unclear"].includes(kind) &&
      amount !== null &&
      !offered.some((ask) => ask.amount === amount)
  )
  return [...offered, ...others]
}

const add = (changes: Change[]) =>
  changes.reduce((sum, { amount }) => sum + toPaise(amount ?? 0), 0)

/** What was agreed in all, and the part of the bill that nobody has explained. */
export function tally(quote: number, billed: number, changes: Change[]) {
  const agreed = add(changes.filter(({ decision }) => decision === "agreed"))
  const undecided = add(
    changes.filter(({ decision }) => decision === null || decision === "unsure")
  )
  return {
    agreed: toRupees(agreed),
    expected: toRupees(toPaise(quote) + agreed),
    pending: toRupees(toPaise(billed) - toPaise(quote) - agreed),
    undecided: toRupees(undecided),
  }
}
