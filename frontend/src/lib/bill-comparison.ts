import { toPaise, toRupees } from "@/lib/paise"
import type { CheckedBill } from "@/types/tools"

interface Row {
  kind: "item" | "charge" | "discount" | "balance"
  name: string
  before: number
  after: number
}

/** Names on the last bill that the player says mean the same as one on the first */
export type SameNames = Record<string, string>

const plain = (name: string) => name.normalize("NFC").trim().replace(/\s+/g, " ").toLowerCase()

/** Combine identical labels within each section, so a repeated fee isn't lost.
 * Work in paise until the display boundary. Renamed items are joined only when the player says so. */
export function compareBills(first: CheckedBill, last: CheckedBill, same: SameNames = {}) {
  if (first.total === null || last.total === null) return null
  const rows = new Map<string, Row>()
  function addBill(bill: CheckedBill, side: "before" | "after", total: number) {
    let sum = 0
    function add(kind: Row["kind"], name: string, value: number) {
      const known = side === "after" ? (same[name] ?? name) : name
      const key = kind + ":" + plain(known)
      const row = rows.get(key) ?? { kind, name: known, before: 0, after: 0 }
      row[side] += value
      rows.set(key, row)
      sum += value
    }
    for (const item of bill.items) add("item", item.name, toPaise(item.amount))
    for (const fee of bill.charges) add("charge", fee.name, toPaise(fee.amount))
    if (bill.discount) add("discount", "", -toPaise(bill.discount))
    if (sum !== total) add("balance", "", total - sum)
  }
  const before = toPaise(first.total),
    after = toPaise(last.total)
  addBill(first, "before", before)
  addBill(last, "after", after)
  return {
    before: toRupees(before),
    after: toRupees(after),
    saved: toRupees(before - after),
    percent: before ? ((Math.abs(after - before) * 100) / before).toFixed(1) : null,
    rows: Array.from(rows.values(), (row) => ({
      ...row,
      before: toRupees(row.before),
      after: toRupees(row.after),
      delta: toRupees(row.after - row.before),
    })),
  }
}

/** Item names that are on only one of the two bills, so they may have been renamed. */
export function loneNames(first: CheckedBill, last: CheckedBill) {
  const names = (bill: CheckedBill) =>
    new Map(bill.items.filter(({ name }) => name).map(({ name }) => [plain(name), name]))
  const [one, other] = [names(first), names(last)]
  return {
    first: [...one].filter(([key]) => !other.has(key)).map(([, name]) => name),
    last: [...other].filter(([key]) => !one.has(key)).map(([, name]) => name),
  }
}

/** Whether both bills are for the same work, as far as the player knows */
export type Scope = "same" | "dropped" | "unsure"

/** The part of the reduction that is a real saving. Null while that isn't known. */
export function comparableSaving(raw: number, scope: Scope | null, dropped: number | null) {
  if (scope === "same") return raw
  if (scope === "dropped" && dropped !== null) return toRupees(toPaise(raw) - toPaise(dropped))
  return null
}
