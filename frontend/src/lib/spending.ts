import { createDeviceStore, useDeviceStore } from "@/lib/device-store"
import { newId } from "@/lib/new-id"
import { dayFromNow } from "@/lib/promises"
import type { SpentKind } from "@/types/tools"

export interface Spent {
  id: string
  name: string
  amount: number
  kind: SpentKind
  /** YYYY-MM-DD */
  day: string
}

export const spentKinds: SpentKind[] = [
  "food",
  "travel",
  "home",
  "shopping",
  "health",
  "fun",
  "other",
]

const isList = (value: unknown): value is Spent[] => Array.isArray(value)
const store = createDeviceStore<Spent[]>("paisa-vasool-spent", [], isList)

/** What the player spent. Kept only on this device, the latest first. */
export const spending = {
  add: (items: Omit<Spent, "id" | "day">[]) =>
    store.set([
      ...items.map((item) => ({ ...item, id: newId(), day: dayFromNow() })),
      ...store.get(),
    ]),
  remove: (id: string) => store.set(store.get().filter((item) => item.id !== id)),
}

export function useSpending() {
  return useDeviceStore(store)
}

/** The month before the one in YYYY-MM */
export function monthBefore(month: string) {
  const [year, number] = month.split("-").map(Number)
  return number === 1 ? `${year - 1}-12` : `${year}-${String(number - 1).padStart(2, "0")}`
}

/** One month added up, with the largest kind first */
export function monthOf(items: Spent[], month: string) {
  const inMonth = items.filter(({ day }) => day.startsWith(month))
  const kinds = spentKinds
    .map((kind) => ({
      kind,
      amount: inMonth.reduce((sum, item) => sum + (item.kind === kind ? item.amount : 0), 0),
    }))
    .filter(({ amount }) => amount > 0)
    .sort((a, b) => b.amount - a.amount)
  return { total: inMonth.reduce((sum, { amount }) => sum + amount, 0), kinds }
}

/** Earlier prices of the same thing: the last one, and the lowest */
export function pricesOf(items: Spent[], name: string) {
  const wanted = name.trim().toLowerCase()
  if (wanted.length < 2) return null
  const found = items.filter((item) => item.name.toLowerCase().includes(wanted))
  if (found.length === 0) return null
  return { last: found[0], lowest: found.reduce((a, b) => (b.amount < a.amount ? b : a)) }
}
