import { createDeviceStore, useDeviceStore } from "@/lib/device-store"
import { newId } from "@/lib/new-id"
import { dayFromNow } from "@/lib/promises"

/** Something the player wants to buy, but not today */
export interface WaitItem {
  id: string
  name: string
  price: number
  /** YYYY-MM-DD */
  decideOn: string
  /** How long they work to earn it. Null when they didn't say what they earn. */
  hours: number | null
  decision: "bought" | "skipped" | null
}

/** Eight hours a day, 26 days a month */
const WORK_HOURS = 208

const isList = (value: unknown): value is WaitItem[] => Array.isArray(value)
const store = createDeviceStore<WaitItem[]>("paisa-vasool-wait", [], isList)

export const waitList = {
  add: (name: string, price: number, days: number, pay: number | null) =>
    store.set([
      {
        id: newId(),
        name,
        price,
        decideOn: dayFromNow(days),
        hours: pay ? Math.max(1, Math.round((price / pay) * WORK_HOURS)) : null,
        decision: null,
      },
      ...store.get(),
    ]),
  decide: (id: string, decision: WaitItem["decision"]) =>
    store.set(store.get().map((item) => (item.id === id ? { ...item, decision } : item))),
  remove: (id: string) => store.set(store.get().filter((item) => item.id !== id)),
}

export function useWaitList() {
  return useDeviceStore(store)
}
