/** Small sums about plans, homes and deliveries over time. */
import { toPaise, toRupees } from "./paise.ts"

/** Whole recharges needed to cover some days, and the days left over at the end */
export function recharges(price: number, valid: number, days: number, left = 0) {
  if (valid <= 0) return null
  const open = Math.max(0, days - left)
  const count = Math.ceil(open / valid)
  return { count, total: toRupees(count * toPaise(price)), spare: count * valid - open }
}

export interface SwitchPlan {
  stay: number
  fee: number
  price: number
  /** How many months the new price lasts */
  months: number
  /** Null when nobody said what comes after */
  later: number | null
}

/** How far ahead switching is after each month. Below zero is behind. It stops where the price is unknown. */
export function switching({ stay, fee, price, months, later }: SwitchPlan, length = 12) {
  let ahead = -toPaise(fee)
  const list: number[] = []
  for (let month = 1; month <= length; month++) {
    const pay = month <= months ? price : later
    if (pay === null) break
    ahead += toPaise(stay) - toPaise(pay)
    list.push(toRupees(ahead))
  }
  return list
}

/** The first month switching is ahead, and the first one after that where it no longer is */
export function turns(ahead: number[]) {
  const from = ahead.findIndex((amount) => amount > 0)
  const until = from < 0 ? -1 : ahead.findIndex((amount, index) => index > from && amount <= 0)
  return { from: from < 0 ? null : from + 1, until: until < 0 ? null : until + 1 }
}

export interface Home {
  rent: number
  /** Going to work and back once */
  trip: number
}
const MONTH = 31

export const homeCost = ({ rent, trip }: Home, days: number) =>
  toRupees(toPaise(rent) + toPaise(trip) * days)

/** The first number of office days at which the other home becomes the cheaper one */
export function homeFlip(first: Home, second: Home) {
  const gap = (days: number) => Math.sign(homeCost(first, days) - homeCost(second, days))
  const start = gap(0)
  for (let days = 1; days <= MONTH; days++) {
    const now = gap(days)
    if (now !== 0 && now !== start) {
      // Homes that cost the same without any travel have no cheaper one to change from
      return start === 0 ? null : { days, cheaper: now > 0 ? 2 : 1 }
    }
  }
  return null
}

export type DeliveryDay = "delivered" | "missed" | "credited" | "unknown"

/** Money to ask for: only days that were missed and haven't been taken off already */
export function missedDeliveries(days: DeliveryDay[], price: number) {
  const missed = days.flatMap((day, index) => (day === "missed" ? [index + 1] : []))
  return { missed, amount: toRupees(missed.length * toPaise(price)) }
}
