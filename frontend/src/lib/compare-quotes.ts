import type { SameNames } from "@/lib/bill-comparison"
import { addedUp } from "@/lib/bill-review"
import type { CheckedBill } from "@/types/tools"

/** One item as it appears in each quote. Null where a quote doesn't have it. */
export interface ComparedItem {
  name: string
  amounts: (number | null)[]
  /** How many each quote gives, where it says so */
  quantities: (number | null)[]
}

function plain(name: string) {
  return name
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ")
    .trim()
}

/** How many words two names share, out of the shorter one's words */
function likeness(first: string, second: string) {
  const [short, long] = [first.split(" "), second.split(" ")].sort((a, b) => a.length - b.length)
  return short.filter((word) => long.includes(word)).length / short.length
}

const SAME_ITEM = 0.6

/**
 * Lines up the same items. Shops name things differently, so most words have to match, or the
 * player says they are the same. Two pieces are never put next to the price of one.
 */
export function compareQuotes(
  quotes: Pick<CheckedBill, "items">[],
  same: SameNames[] = []
): ComparedItem[] {
  const rows: ComparedItem[] = []
  quotes.forEach((quote, place) => {
    for (const item of quote.items) {
      const name = plain(same[place]?.[item.name] ?? item.name)
      if (!name) continue
      const row = rows
        .filter(({ amounts }) => amounts[place] === null)
        .filter(({ quantities }) =>
          quantities.every((count) => count === null || !item.quantity || count === item.quantity)
        )
        .map((candidate) => ({ candidate, score: likeness(plain(candidate.name), name) }))
        .filter(({ score }) => score >= SAME_ITEM)
        .sort((a, b) => b.score - a.score)[0]?.candidate
      if (row) {
        row.amounts[place] = item.amount
        row.quantities[place] = item.quantity
      } else {
        const only = <T,>(value: T) => quotes.map((_, index) => (index === place ? value : null))
        rows.push({
          name: item.name,
          amounts: only(item.amount),
          quantities: only(item.quantity),
        })
      }
    }
  })
  return rows
}

/** The printed total, or the lines added up. Null when there is no amount at all. */
export function quoteTotal(bill: CheckedBill) {
  return bill.total ?? (addedUp(bill) || null)
}
