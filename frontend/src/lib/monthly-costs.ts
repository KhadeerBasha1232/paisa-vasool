import { createDeviceStore, useDeviceStore } from "@/lib/device-store"
import { outcomes } from "@/lib/outcomes"
import { toPaise } from "@/lib/paise"
import { savedIn, type PriceChange } from "@/lib/price-change"

export interface MonthlyCost {
  id: string
  name: string
  amount: number
  used: boolean
  /** A lower price the player has got */
  change?: PriceChange
}

const isList = (value: unknown): value is MonthlyCost[] => Array.isArray(value)
const store = createDeviceStore<MonthlyCost[]>("paisa-vasool-costs", [], isList)

function update(id: string, change: Partial<MonthlyCost>) {
  return store.set(store.get().map((cost) => (cost.id === id ? { ...cost, ...change } : cost)))
}

/** One entry in the jar for each checked month, so the same month can never count twice */
const entryOf = (id: string, month: string) => `cost:${id}:${month}`

/** What the player pays every month. Kept only on this device, the largest first. */
export const monthlyCosts = {
  add: (name: string, amount: number) =>
    store.set(
      [...store.get(), { id: Date.now().toString(36), name, amount, used: true }].sort(
        (a, b) => b.amount - a.amount
      )
    ),
  setUsed: (id: string, used: boolean) => update(id, { used }),
  setChange: (id: string, change: PriceChange) => update(id, { change }),
  /** Records what was really paid in one month, and puts the difference in the jar. */
  confirm: (id: string, month: string, paid: number) => {
    const cost = store.get().find((item) => item.id === id)
    if (!cost?.change || month in cost.change.paid) return true
    const kept = update(id, { change: { ...cost.change, paid: { ...cost.change.paid, [month]: paid } } })
    const saved = savedIn(cost.amount, paid)
    if (saved === 0) return kept
    const label = `${cost.name} · ${month}`
    return (
      outcomes.put({ id: entryOf(id, month), label, paise: toPaise(saved), evidence: "self" }) &&
      kept
    )
  },
  /** Takes the lower price back, with everything it had added to the jar */
  removeChange: (id: string) => {
    const change = store.get().find((item) => item.id === id)?.change
    for (const month of Object.keys(change?.paid ?? {})) outcomes.remove(entryOf(id, month))
    update(id, { change: undefined })
  },
  remove: (id: string) => store.set(store.get().filter((cost) => cost.id !== id)),
}

export function useMonthlyCosts() {
  return useDeviceStore(store)
}
