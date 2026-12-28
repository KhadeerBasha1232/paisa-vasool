/** Small sums between people: shop accounts, deposits, shared dishes and what both remember. */
import { toPaise, toRupees } from "./paise.ts"
import { equalShares } from "./split-bill.ts"

export type AccountKind = "bought" | "paid" | "returned"
export interface AccountLine {
  id: string
  kind: AccountKind
  name: string
  amount: number | null
}

/** What is owed to the shop. Payments and returns bring it down. */
export function accountTotal(opening: number, lines: AccountLine[]) {
  return toRupees(
    lines.reduce(
      (sum, { kind, amount }) => sum + (kind === "bought" ? 1 : -1) * toPaise(amount ?? 0),
      toPaise(opening)
    )
  )
}

/** Whether two lines say the same thing, which may be one line written twice */
export function hasRepeat(lines: AccountLine[]) {
  const seen = lines
    .filter(({ amount }) => amount)
    .map(({ kind, name, amount }) => `${kind}|${name.trim().toLowerCase()}|${amount}`)
  return new Set(seen).size < seen.length
}

export interface DepositEvent {
  id: string
  kind: "taken" | "returned" | "refund"
  /** How many containers, or rupees for a refund */
  value: number
}

/** Containers still out, the deposit on them, and what is due for those that went back */
export function deposits(events: DepositEvent[], each: number) {
  const sum = (kind: DepositEvent["kind"]) =>
    events.reduce((total, event) => total + (event.kind === kind ? event.value : 0), 0)
  const out = sum("taken") - sum("returned")
  return {
    out,
    held: toRupees(out * toPaise(each)),
    due: toRupees(sum("returned") * toPaise(each) - toPaise(sum("refund"))),
  }
}

export interface Dish {
  id: string
  name: string
  /** Below zero for a discount */
  amount: number | null
  /** The places of the people who share it */
  people: number[]
}

/** What each person owes, to the last paisa */
export function dishShares(dishes: Dish[], people: number) {
  const totals = Array<number>(people).fill(0)
  for (const { amount, people: sharers } of dishes) {
    if (!amount || sharers.length === 0) continue
    const places = [...sharers].sort((a, b) => a - b)
    equalShares(toPaise(amount), places.length).forEach((part, index) => {
      totals[places[index]] += part
    })
  }
  return totals.map(toRupees)
}

export interface Remembered {
  total: number | null
  paid: number | null
  /** YYYY-MM-DD */
  day: string
}
export const isFull = ({ total, paid, day }: Remembered) =>
  total !== null && paid !== null && day !== "" && paid <= total

/** What two people remember differently, and what each thinks is left to pay */
export function readBack(first: Remembered, second: Remembered) {
  const rest = ({ total, paid }: Remembered) =>
    toRupees(toPaise(total ?? 0) - toPaise(paid ?? 0))
  return {
    differs: (["total", "paid", "day"] as const).filter((part) => first[part] !== second[part]),
    rest: [rest(first), rest(second)] as const,
  }
}

export interface Cover {
  before: number | null
  after: number | null
  /** The same part, with the same things covered */
  same: "yes" | "no" | "unsure" | null
}

/** Whether two warranties can be compared, and by how many months the new one is shorter */
export function coverChange({ before, after, same }: Cover) {
  if (same === "no") return { state: "different" as const, less: 0 }
  if (before === null || after === null || same !== "yes") {
    return { state: "unknown" as const, less: 0 }
  }
  const less = before - after
  return { state: less > 0 ? ("less" as const) : less < 0 ? ("more" as const) : ("same" as const), less }
}
