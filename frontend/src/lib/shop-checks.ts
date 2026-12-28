/** Small sums made while buying something. Amounts are in rupees and added up in whole paise. */
import { toPaise, toRupees } from "./paise.ts"

const add = (...amounts: number[]) =>
  toRupees(amounts.reduce((sum, amount) => sum + toPaise(amount), 0))

/** What a missing charge may cost before the other quote wins. Negative when it has already lost. */
export const flipPoint = (complete: number, partial: number) => add(complete, -partial)

export type FareBasis = "each" | "total"

/** What a whole group pays. A price is never multiplied until someone says what it is for. */
export function groupTotal(amount: number, people: number, basis: FareBasis) {
  return basis === "each" ? toRupees(toPaise(amount) * people) : amount
}

/** Collecting it costs the trip as well. Above zero means delivery is cheaper. */
export function compareOffers(collect: number, delivered: number, trip: number) {
  const withTrip = add(collect, trip)
  return { withTrip, gap: add(withTrip, -delivered) }
}

/** What comes back from the seller. Below zero is still to pay. */
export const changeDue = (due: number, cash: number, digital: number) => add(cash, digital, -due)

export interface PackSize {
  price: number
  /** In the smallest unit, such as grams */
  size: number
}
const MAX_PACKS = 1000

/** The cheapest whole packs that cover what is needed, then the one with the least left over */
export function justEnough(need: number, first: PackSize, second: PackSize) {
  if (!(need > 0 && first.size > 0 && second.size > 0)) return null
  const most = Math.ceil(need / first.size)
  if (most > MAX_PACKS || need / second.size > MAX_PACKS) return null
  const ways = Array.from({ length: most + 1 }, (_, a) => {
    const b = Math.ceil(Math.max(0, need - a * first.size) / second.size)
    return {
      counts: [a, b] as const,
      cost: toRupees(a * toPaise(first.price) + b * toPaise(second.price)),
      spare: a * first.size + b * second.size - need,
    }
  })
  return ways.sort((a, b) => a.cost - b.cost || a.spare - b.spare)[0]
}

/** The price of what is inside the container. Null when the container weighs more than everything. */
export function weighed(rate: number, scale: number, container: number, isZeroed: boolean) {
  // A scale that was set to zero has already left the container out
  const grams = isZeroed ? scale : scale - container
  if (grams < 0) return null
  const cost = (weight: number) => toRupees(Math.round((toPaise(rate) * weight) / 1000))
  return { grams, pay: cost(grams), withContainer: cost(scale) }
}

/** The basket now against the basket with one more thing in it */
export function basketChange(basket: {
  now: number
  fee: number
  extra: number
  newFee: number
  lostCoupon: number
}) {
  const before = add(basket.now, basket.fee)
  const after = add(basket.now, basket.extra, basket.newFee, basket.lostCoupon)
  return { before, after, more: add(after, -before) }
}

/** What comes back when one thing is returned. Null when it cost more than the whole order. */
export function partRefund(order: {
  paid: number
  item: number
  coupon: number
  losesCoupon: boolean
  fee: number
}) {
  const kept = add(order.paid, order.coupon, -order.item, order.losesCoupon ? 0 : -order.coupon)
  if (add(order.paid, order.coupon, -order.item) < 0) return null
  return { kept: Math.max(0, kept), back: Math.max(0, add(order.paid, -Math.max(0, kept), -order.fee)) }
}
