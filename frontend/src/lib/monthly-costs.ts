import { createDeviceStore, useDeviceStore } from "@/lib/device-store"

export interface MonthlyCost {
  id: string
  name: string
  amount: number
  used: boolean
}

const isList = (value: unknown): value is MonthlyCost[] => Array.isArray(value)
const store = createDeviceStore<MonthlyCost[]>("paisa-vasool-costs", [], isList)

/** What the player pays every month. Kept only on this device, the largest first. */
export const monthlyCosts = {
  add: (name: string, amount: number) =>
    store.set(
      [...store.get(), { id: Date.now().toString(36), name, amount, used: true }].sort(
        (a, b) => b.amount - a.amount
      )
    ),
  setUsed: (id: string, used: boolean) =>
    store.set(store.get().map((cost) => (cost.id === id ? { ...cost, used } : cost))),
  remove: (id: string) => store.set(store.get().filter((cost) => cost.id !== id)),
}

export function useMonthlyCosts() {
  return useDeviceStore(store)
}
