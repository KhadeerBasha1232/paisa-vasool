import { createDeviceStore } from "@/lib/device-store"

const isList = (value: unknown): value is string[] => Array.isArray(value)
const store = createDeviceStore<string[]>("paisa-vasool-receipts", [], isList)

/** Receipts counted before each saving got its own entry. New ones are in `outcomes`. */
export const countedReceipts = {
  has: (before: number, after: number) => store.get().includes(`${before}-${after}`),
}
