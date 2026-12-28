/** Which pack is cheaper, and what a sale really takes off. Plain maths, nothing is sent. */

export const units = ["g", "kg", "ml", "l", "piece"] as const
export type Unit = (typeof units)[number]
type Family = "g" | "ml" | "piece"

/** What one unit is in the smallest one, and how much is shown as "per" */
const sizes: Record<Unit, { family: Family; times: number }> = {
  g: { family: "g", times: 1 },
  kg: { family: "g", times: 1000 },
  ml: { family: "ml", times: 1 },
  l: { family: "ml", times: 1000 },
  piece: { family: "piece", times: 1 },
}
export const shownPer: Record<Family, number> = { g: 100, ml: 100, piece: 1 }

/** A size in grams, millilitres or pieces, so that two packs can be put together */
export function inSmallest(size: number, unit: Unit) {
  const { family, times } = sizes[unit]
  // Without rounding, 0.3 kg would be a hair more than 300 g
  return { family, size: Math.round(size * times * 1000) / 1000 }
}

export interface Pack {
  price: number | null
  size: number | null
  unit: Unit
}

export interface PackRate {
  index: number
  family: Family
  /** Rupees for 100 g, 100 ml or one piece */
  rate: number
  /** How much more it costs than the cheapest one, in percent */
  more: number
}

/** The packs with the cheapest first. Null when grams and pieces are mixed or one is missing. */
export function comparePacks(packs: Pack[]): PackRate[] | null {
  const full = packs.flatMap(({ price, size, unit }, index) => {
    if (!price || !size) return []
    const { family, times } = sizes[unit]
    return [{ index, family, rate: (price / (size * times)) * shownPer[family] }]
  })
  if (full.length < 2 || new Set(full.map(({ family }) => family)).size > 1) return null
  const lowest = Math.min(...full.map(({ rate }) => rate))
  return full
    .map((pack) => ({ ...pack, more: Math.round((pack.rate / lowest - 1) * 100) }))
    .sort((a, b) => a.rate - b.rate)
}

export interface Sale {
  /** The crossed-out price */
  price: number | null
  off: number | null
  /** A second discount, taken from what is left */
  extra: number | null
  coupon: number | null
  /** Delivery and other charges */
  fees: number | null
  /** What it normally sells for, if the player knows */
  usual: number | null
}

export interface SaleResult {
  pay: number
  /** Off the crossed-out price, with every charge counted */
  percent: number
  /** Two discounts simply added together, as shops like to say it */
  claimed: number
  /** Below the usual price. Negative when the "sale" costs more. Null when it isn't known. */
  saved: number | null
}

export function realSale({ price, off, extra, coupon, fees, usual }: Sale): SaleResult | null {
  if (!price) return null
  const reduced = price * (1 - (off ?? 0) / 100) * (1 - (extra ?? 0) / 100)
  const pay = Math.round((Math.max(0, reduced - (coupon ?? 0)) + (fees ?? 0)) * 100) / 100
  return {
    pay,
    percent: Math.round((1 - pay / price) * 100),
    claimed: (off ?? 0) + (extra ?? 0),
    saved: usual ? Math.round((usual - pay) * 100) / 100 : null,
  }
}
