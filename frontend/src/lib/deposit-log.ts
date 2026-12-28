import type { DepositEvent } from "@/lib/account-checks"
import { createDeviceStore, useDeviceStore } from "@/lib/device-store"
import { newId } from "@/lib/new-id"

export interface DepositLog {
  each: number | null
  events: DepositEvent[]
}

const empty: DepositLog = { each: null, events: [] }
const isLog = (value: unknown): value is DepositLog =>
  typeof value === "object" && value !== null && Array.isArray((value as DepositLog).events)
const store = createDeviceStore<DepositLog>("paisa-vasool-deposits", empty, isLog)

/** Containers taken and given back, kept only on this device. */
export const depositLog = {
  setEach: (each: number | null) => store.set({ ...store.get(), each }),
  add: (kind: DepositEvent["kind"], value: number) => {
    const log = store.get()
    return store.set({ ...log, events: [...log.events, { id: newId(), kind, value }] })
  },
  undo: () => {
    const log = store.get()
    return store.set({ ...log, events: log.events.slice(0, -1) })
  },
}

export const useDepositLog = () => useDeviceStore(store)
