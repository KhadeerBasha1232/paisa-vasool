import { createDeviceStore, useDeviceStore } from "@/lib/device-store"

/** Money someone said they would pay */
export interface MoneyPromise {
  id: string
  name: string
  amount: number
  /** YYYY-MM-DD */
  due: string
}

const DAY_MS = 86_400_000

const isList = (value: unknown): value is MoneyPromise[] => Array.isArray(value)
const store = createDeviceStore<MoneyPromise[]>("paisa-vasool-promises", [], isList)

/** Promises kept only on this device, the most urgent first. */
export const promises = {
  add: (promise: Omit<MoneyPromise, "id">) =>
    store.set(
      [...store.get(), { ...promise, id: Date.now().toString(36) }].sort((a, b) =>
        a.due.localeCompare(b.due)
      )
    ),
  remove: (id: string) => store.set(store.get().filter((item) => item.id !== id)),
}

export function usePromises() {
  return useDeviceStore(store)
}

/** The local date as YYYY-MM-DD, some days from now */
export function dayFromNow(days = 0) {
  const day = new Date()
  day.setDate(day.getDate() + days)
  const two = (value: number) => String(value).padStart(2, "0")
  return `${day.getFullYear()}-${two(day.getMonth() + 1)}-${two(day.getDate())}`
}

/** Whole days since a date. Negative when it's still ahead. */
export function daysLate(due: string) {
  return Math.round((Date.parse(dayFromNow()) - Date.parse(due)) / DAY_MS)
}
