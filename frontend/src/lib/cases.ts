import { createDeviceStore, useDeviceStore } from "@/lib/device-store"
import type { CaseDraft, MoneyCase } from "@/types/case"

const isList = (value: unknown): value is MoneyCase[] => Array.isArray(value)
const store = createDeviceStore<MoneyCase[]>("paisa-vasool-cases", [], isList)

const MIN_AMOUNT = 10
const MIN_GAP = 4

export const emptyDraft: CaseDraft = {
  role: "landlord",
  topic: "",
  offer: null,
  target: null,
  facts: [],
  date: null,
}

/** The player's cases, newest first. */
export const cases = {
  get: (id: string) => store.get().find((item) => item.id === id),
  add: (draft: CaseDraft) => {
    const id = Date.now().toString(36)
    store.set([
      { ...draft, id, created: Date.now(), plan: null, limit: null, rehearsed: null, final: null },
      ...store.get(),
    ])
    return id
  },
  update: (id: string, change: Partial<MoneyCase>) =>
    store.set(store.get().map((item) => (item.id === id ? { ...item, ...change } : item))),
  remove: (id: string) => store.set(store.get().filter((item) => item.id !== id)),
}

export function useCases() {
  return useDeviceStore(store)
}

/** A case whose two amounts can be used. Zero is real: they may be returning nothing. */
export type ReadyCase = MoneyCase & { offer: number; target: number }

export function isReady<T extends CaseDraft>(item: T): item is T & ReadyCase {
  const fits = (amount: number | null) => amount !== null && (amount === 0 || amount >= MIN_AMOUNT)
  return fits(item.offer) && fits(item.target) && Math.abs(item.target! - item.offer!) >= MIN_GAP
}

/** What the player kept: more money received, or less money paid. */
export function keptBy({ offer, target }: { offer: number; target: number }, final: number) {
  return Math.max(0, target > offer ? final - offer : offer - final)
}
