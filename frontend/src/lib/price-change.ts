import { toPaise, toRupees } from "@/lib/paise"

/** A lower price for some months. `later` is null when nobody said what comes after. */
export interface PriceChange {
  price: number
  months: number
  later: number | null
  fee: number
  /** The first month at the new price, as YYYY-MM */
  start: string
  /** What was really paid, by month, once the player has checked it */
  paid: Record<string, number>
}

const YEAR = 12

/** What twelve months cost with the new price, or null when a later price is missing */
export function yearCost({
  price,
  months,
  later,
  fee,
}: Pick<PriceChange, "price" | "months" | "later" | "fee">) {
  const cheap = Math.min(months, YEAR)
  if (cheap < YEAR && later === null) return null
  return fee + price * cheap + (later ?? 0) * (YEAR - cheap)
}

/** The month some steps after a YYYY-MM */
export function monthAfter(start: string, steps: number) {
  const [year, month] = start.split("-").map(Number)
  const day = new Date(year, month - 1 + steps, 1)
  return `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}`
}

/** What is paid this month: the lower price while it lasts, then the later one if it is known */
export function priceNow(normal: number, change?: PriceChange, now = new Date()) {
  if (!change) return normal
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`
  if (month < change.start) return normal
  if (month < monthAfter(change.start, change.months)) return change.price
  return change.later ?? normal
}

/** What was saved in one month, never below zero */
export function savedIn(normal: number, paid: number) {
  return toRupees(Math.max(0, toPaise(normal) - toPaise(paid)))
}

/** Savings from checked payments, kept apart from what is only expected. */
export function progressOf(normal: number, change: PriceChange) {
  const confirmed = Object.values(change.paid).reduce((sum, paid) => sum + savedIn(normal, paid), 0)
  const cost = yearCost(change)
  return {
    confirmed,
    expected: cost === null ? null : Math.max(0, normal * YEAR - cost - confirmed),
  }
}

/** The first month of the year that hasn't been checked, if it has already begun */
export function monthToCheck({ start, paid }: PriceChange, now = new Date()) {
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`
  for (let step = 0; step < YEAR; step++) {
    const month = monthAfter(start, step)
    if (month > today) return null
    if (!(month in paid)) return month
  }
  return null
}
