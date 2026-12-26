import { createDeviceStore, useDeviceStore } from "@/lib/device-store"

const isList = (value: unknown): value is string[] => Array.isArray(value)
const store = createDeviceStore<string[]>("paisa-vasool-receipts", [], isList)

/** Only the totals are compared, because a second photo of a bill can read its lines differently. */
const nameOf = (before: number, after: number) => `${before}-${after}`

/** Receipts whose saving is already in the money jar, so the same two bills never count twice. */
export const countedReceipts = {
  add: (before: number, after: number) => store.set([...store.get(), nameOf(before, after)]),
}

export function useIsCounted(before: number, after: number) {
  return useDeviceStore(store).includes(nameOf(before, after))
}
