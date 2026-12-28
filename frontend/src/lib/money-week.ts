import type { MonthlyCost } from "@/lib/monthly-costs"
import type { Outcome } from "@/lib/outcomes"
import { toPaise, toRupees } from "@/lib/paise"
import { priceNow } from "@/lib/price-change"
import { balanceOf, dayFromNow, type MoneyPromise } from "@/lib/promises"
import type { WeekFigures } from "@/types/tools"

const DAYS = 7
const WEEK_MS = DAYS * 86_400_000

const add = (amounts: number[]) =>
  toRupees(amounts.reduce((sum, amount) => sum + toPaise(amount), 0))

/** The last seven days and the next seven, from what the player entered on this device. */
export function moneyWeek(
  entries: Outcome[],
  promises: MoneyPromise[],
  costs: MonthlyCost[]
): WeekFigures {
  const since = Date.now() - WEEK_MS
  const recent = (kind: Outcome["kind"]) =>
    toRupees(
      entries.reduce(
        (sum, entry) => sum + (entry.kind === kind && entry.time >= since ? entry.paise : 0),
        0
      )
    )
  const today = dayFromNow()
  const end = dayFromNow(DAYS)
  const open = promises.filter((promise) => promise.due && balanceOf(promise).left > 0)
  const amounts = (list: MoneyPromise[]) =>
    add(list.map((promise) => Math.min(promise.next ?? Infinity, balanceOf(promise).left)))
  const isOut = ({ direction }: MoneyPromise) => direction === "out"
  return {
    kind: "week",
    saved: recent("saving"),
    recovered: recent("recovered"),
    due_in: amounts(open.filter((one) => !isOut(one) && one.due >= today && one.due <= end)),
    late: amounts(open.filter((one) => !isOut(one) && one.due < today)),
    // What the player already owes late still has to be paid now
    due_out: amounts(open.filter((one) => isOut(one) && one.due <= end)),
    monthly: add(costs.map(({ amount, change }) => priceNow(amount, change))),
  }
}
