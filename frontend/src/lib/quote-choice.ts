import type { SameNames } from "@/lib/bill-comparison"
import { quoteTotal } from "@/lib/compare-quotes"
import { toPaise, toRupees } from "@/lib/paise"
import type { CheckedBill, QuotePart, QuoteTerms } from "@/types/tools"

export const quoteParts: QuotePart[] = ["installation", "delivery", "tax"]
export type Priority = "low" | "long" | "fast"
/** Something the shop still has to say */
export type Missing = QuotePart | "warranty" | "days"

/** One quote, with what the player added to what was read */
export interface QuoteCard {
  id: string
  bill: CheckedBill
  terms: QuoteTerms
  /** The price of each part that costs extra */
  extra: Partial<Record<QuotePart, number | null>>
  /** Days until delivery */
  days: number | null
  /** Names here that mean the same as one on the first quote */
  same: SameNames
}

const nothingSaid: QuoteTerms = {
  installation: "unknown",
  delivery: "unknown",
  tax: "unknown",
  warranty_months: null,
  not_included: "",
}

export const newQuote = (id: string, bill: CheckedBill): QuoteCard => ({
  id,
  bill,
  terms: bill.terms ?? nothingSaid,
  extra: {},
  days: null,
  same: {},
})

/** The parts of the price that nobody has named yet */
export const openParts = ({ terms, extra }: QuoteCard) =>
  quoteParts.filter(
    (part) =>
      terms[part] === "unknown" || (terms[part] === "extra" && (extra[part] ?? null) === null)
  )

/** What is known of the full cost. It is only the whole cost once nothing is open. */
export function costOf(quote: QuoteCard) {
  const total = quoteTotal(quote.bill)
  if (total === null) return { amount: null, complete: false }
  const extras = quoteParts
    .filter((part) => quote.terms[part] === "extra")
    .reduce((sum, part) => sum + toPaise(quote.extra[part] ?? 0), 0)
  return {
    amount: toRupees(toPaise(total) + extras),
    complete: openParts(quote).length === 0,
  }
}

/** What to ask each shop. For a warranty or a date, only when that is what matters. */
export function missingIn(quote: QuoteCard, priority: Priority | null): Missing[] {
  const missing: Missing[] = openParts(quote)
  if (priority === "long" && quote.terms.warranty_months === null) missing.push("warranty")
  if (priority === "fast" && quote.days === null) missing.push("days")
  return missing
}

/** The one with the smallest value, unless something is unknown or two are equal */
function clearBest(values: (number | null)[]) {
  if (values.some((value) => value === null)) return null
  const best = Math.min(...(values as number[]))
  const places = values.flatMap((value, place) => (value === best ? [place] : []))
  return places.length === 1 ? places[0] : null
}

/** The quote that fits what matters most, or null while that can't be said honestly. */
export function bestQuote(quotes: QuoteCard[], priority: Priority) {
  if (priority === "long") {
    return clearBest(
      quotes.map(({ terms }) => (terms.warranty_months === null ? null : -terms.warranty_months))
    )
  }
  if (priority === "fast") return clearBest(quotes.map(({ days }) => days))
  const costs = quotes.map(costOf)
  const place = clearBest(costs.map(({ amount }) => amount))
  // Open parts can only add to a cost, so an open quote may still lose but never win
  return place !== null && costs[place].complete ? place : null
}
