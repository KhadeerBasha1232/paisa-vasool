import type { CheckedBill } from "@/types/tools"

/** One item as it appears in each quote. Null where a quote doesn't have it. */
export interface ComparedItem {
  name: string
  amounts: (number | null)[]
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

/** Lines up the same items. Shops name things differently, so most words have to match. */
export function compareQuotes(quotes: Pick<CheckedBill, "items">[]): ComparedItem[] {
  const rows: ComparedItem[] = []
  quotes.forEach((quote, place) => {
    for (const item of quote.items) {
      const name = plain(item.name)
      if (!name) continue
      const row = rows
        .filter(({ amounts }) => amounts[place] === null)
        .map((candidate) => ({ candidate, score: likeness(plain(candidate.name), name) }))
        .filter(({ score }) => score >= SAME_ITEM)
        .sort((a, b) => b.score - a.score)[0]?.candidate
      if (row) row.amounts[place] = item.amount
      else {
        const amounts = quotes.map((_, index) => (index === place ? item.amount : null))
        rows.push({ name: item.name, amounts })
      }
    }
  })
  return rows
}

/** The printed total, or the lines added up when there is none */
export function quoteTotal({ total, items, charges, discount }: Omit<CheckedBill, "findings">) {
  const add = (rows: { amount: number }[]) => rows.reduce((sum, { amount }) => sum + amount, 0)
  return total ?? add(items) + add(charges) - discount
}
