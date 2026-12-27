import { toPaise, toRupees } from "@/lib/paise"
import type { BillFinding, BillRow, CheckedBill } from "@/types/tools"

/** What the player decided about something that looked odd */
export type FindingChoice = "ask" | "right" | "unsure"

const ROUNDING = 100

/** Every row to review. Bills from before rows were kept get theirs from the two lists. */
export function rowsOf(bill: CheckedBill): BillRow[] {
  if (bill.rows) return bill.rows
  const plain = { box: null, page: 1, sure: true }
  return [
    ...bill.items.map((item, index) => ({
      ...item,
      ...plain,
      id: `item-${index}`,
      kind: "item" as const,
      percent: null,
    })),
    ...bill.charges.map((charge, index) => ({
      ...charge,
      ...plain,
      id: `charge-${index}`,
      kind: "charge" as const,
      quantity: null,
      rate: null,
    })),
  ]
}

/** The same bill with its rows changed. Rows without an amount stay in the list, but don't count. */
export function withRows(bill: CheckedBill, rows: BillRow[]): CheckedBill {
  const known = rows.filter((row): row is BillRow & { amount: number } => row.amount !== null)
  return {
    ...bill,
    rows,
    items: known
      .filter(({ kind }) => kind === "item")
      .map(({ name, amount, quantity, rate }) => ({ name, amount, quantity, rate })),
    charges: known
      .filter(({ kind }) => kind === "charge")
      .map(({ name, amount, percent }) => ({ name, amount, percent })),
  }
}

/** The rows added up, with charges and without the discount. */
export function addedUp({ items, charges, discount }: CheckedBill) {
  const sum = [...items, ...charges].reduce((total, { amount }) => total + toPaise(amount), 0)
  return toRupees(sum - toPaise(discount))
}

/** What the printed total has that the rows don't explain. Zero when tax is already in the prices. */
export function unexplained(bill: CheckedBill) {
  if (bill.total === null) return 0
  const gap = toPaise(bill.total) - toPaise(addedUp(bill))
  const withoutTax = toPaise(addedUp({ ...bill, charges: [] }))
  const included = Math.abs(toPaise(bill.total) - withoutTax) <= ROUNDING
  return Math.abs(gap) <= ROUNDING || included ? 0 : toRupees(gap)
}

/** Whether the bill can support a saving: nothing missing, and anything odd checked on paper. */
export function isComplete(bill: CheckedBill) {
  if (bill.total === null || rowsOf(bill).some(({ amount }) => amount === null)) return false
  const isOdd =
    unexplained(bill) !== 0 || bill.warnings?.some((warning) => warning !== "missing_amount")
  return !isOdd || bill.reviewed === true
}

/**
 * How much the player wants to ask about. Two warnings about one row count once, and a wrong total
 * that only repeats another warning isn't added on top of it.
 */
export function disputed(findings: BillFinding[], choices: (FindingChoice | undefined)[]) {
  const byRow = new Map<string, number>()
  const totals: number[] = []
  findings.forEach((finding, index) => {
    if (choices[index] !== "ask") return
    const amount = toPaise(finding.amount)
    if (finding.kind === "sum") totals.push(amount)
    else {
      const row = finding.rows?.[0] ?? `finding-${index}`
      byRow.set(row, Math.max(byRow.get(row) ?? 0, amount))
    }
  })
  const rows = [...byRow.values()]
  const all = rows.reduce((sum, amount) => sum + amount, 0)
  const repeats = (total: number) =>
    [...rows, all].some((amount) => Math.abs(amount - total) <= ROUNDING)
  return toRupees(all + totals.filter((total) => !repeats(total)).reduce((sum, n) => sum + n, 0))
}
