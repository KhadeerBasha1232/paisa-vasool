import type { EmiFigures } from "@/types/tools"

export interface EmiCost {
  /** Everything paid by the end */
  total: number
  /** How much more that is than paying in full. Below zero when the EMI is cheaper. */
  extra: number
  /** Yearly interest in percent, with fees counted. Null when there is none to work out. */
  rate: number | null
  /** Months of putting the same money aside until the full price is there */
  waitMonths: number
}

/** 100 times the money every month. Anything above it isn't a real offer. */
const MAX_MONTHLY_RATE = 100
const ROUNDS = 80

/** What a row of monthly payments is worth today */
function worthToday(monthly: number, months: number, rate: number) {
  return rate === 0 ? monthly * months : (monthly * (1 - (1 + rate) ** -months)) / rate
}

/** The monthly rate at which the payments are worth exactly what was borrowed */
function monthlyRate(borrowed: number, monthly: number, months: number) {
  if (borrowed <= 0 || worthToday(monthly, months, 0) <= borrowed) return null
  let low = 0
  let high = MAX_MONTHLY_RATE
  if (worthToday(monthly, months, high) > borrowed) return null
  for (let round = 0; round < ROUNDS; round++) {
    const middle = (low + high) / 2
    if (worthToday(monthly, months, middle) > borrowed) low = middle
    else high = middle
  }
  return high
}

/** The real cost of an offer, or null until the three main figures are there. */
export function emiCost({ price, monthly, months, fee, down }: EmiFigures): EmiCost | null {
  if (!price || !monthly || !months) return null
  const first = down ?? 0
  const total = first + (fee ?? 0) + monthly * months
  // A fee is paid at the start, so it makes the borrowed amount smaller
  const rate = monthlyRate(price - first - (fee ?? 0), monthly, months)
  return {
    total,
    extra: total - price,
    rate: rate === null ? null : rate * 12 * 100,
    waitMonths: Math.ceil(Math.max(0, price - first) / monthly),
  }
}
