import type { CheckedBill } from "@/types/tools"

const paise = (amount: number) => Math.round(amount * 100)

interface Row {
  kind: "item" | "charge" | "discount" | "balance"
  name: string
  before: number
  after: number
}

/** Combine identical labels within each section, so a repeated fee isn't lost.
 * Work in paise until the display boundary. Never guess at renamed items. */
export function compareBills(first: CheckedBill, last: CheckedBill) {
  if (first.total === null || last.total === null) return null
  const rows = new Map<string, Row>()
  function addBill(bill: CheckedBill, side: "before" | "after", total: number) {
    let sum = 0
    function add(kind: Row["kind"], name: string, value: number) {
      const key = kind + ":" + name.normalize("NFC").trim().replace(/\s+/g, " ").toLowerCase()
      const row = rows.get(key) ?? { kind, name, before: 0, after: 0 }
      row[side] += value
      rows.set(key, row)
      sum += value
    }
    for (const item of bill.items) add("item", item.name, paise(item.amount))
    for (const fee of bill.charges) add("charge", fee.name, paise(fee.amount))
    if (bill.discount) add("discount", "", -paise(bill.discount))
    if (sum !== total) add("balance", "", total - sum)
  }
  const before = paise(first.total),
    after = paise(last.total)
  addBill(first, "before", before)
  addBill(last, "after", after)
  return {
    before: before / 100,
    after: after / 100,
    saved: (before - after) / 100,
    percent: before ? ((Math.abs(after - before) * 100) / before).toFixed(1) : null,
    rows: Array.from(rows.values(), (row) => ({
      ...row,
      before: row.before / 100,
      after: row.after / 100,
      delta: (row.after - row.before) / 100,
    })),
  }
}
