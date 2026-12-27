import { cases, keptBy } from "@/lib/cases"
import { countedReceipts } from "@/lib/counted-receipts"
import { deviceProgress } from "@/lib/device-progress"
import { createDeviceStore, useDeviceStore } from "@/lib/device-store"
import { toPaise, toRupees } from "@/lib/paise"

/** Something that really happened with money, recorded once and changed in place. */
export interface Outcome {
  /** `case:<id>` for a case, so confirming it again corrects the same entry */
  id: string
  /** Money that came back, such as a repaid loan, is never counted as a saving */
  kind: "saving" | "recovered"
  /** "document" when the player checked and compared two bills. Nothing here is proof. */
  evidence: "self" | "document"
  paise: number
  /** What it was about. Stays on this device. */
  label: string
  time: number
  /** The two totals in paise, to notice the same receipt added twice */
  totals?: [number, number]
}

interface Ledger {
  version: 1
  /** What was in the jar before entries were kept, in paise */
  opening: number
  entries: Outcome[]
}

const KEY = "paisa-vasool-outcomes"
const isLedger = (value: unknown): value is Ledger =>
  typeof value === "object" &&
  value !== null &&
  (value as Ledger).version === 1 &&
  Array.isArray((value as Ledger).entries)

/**
 * Starts from the old single total. Finished cases always added their saving to it, so their part
 * moves into entries that can be corrected. The sum stays exactly what the player had.
 */
function fromOldTotal(): Ledger {
  const opening = toPaise(deviceProgress.get().real)
  const finished = cases
    .all()
    .filter((item) => item.final !== null && item.offer !== null && item.target !== null)
    .map((item) => ({
      id: `case:${item.id}`,
      kind: "saving" as const,
      evidence: "self" as const,
      paise: toPaise(keptBy({ offer: item.offer!, target: item.target! }, item.final!)),
      label: item.topic,
      time: item.created,
    }))
    .filter(({ paise }) => paise > 0)
  const inCases = finished.reduce((sum, { paise }) => sum + paise, 0)
  // Can't happen unless the storage was edited. Then the old total is left as it is
  if (inCases > opening) return { version: 1, opening, entries: [] }
  return { version: 1, opening: opening - inCases, entries: finished }
}

const store = createDeviceStore<Ledger>(KEY, fromOldTotal(), isLedger)
// Written once, so the old total is read only a single time. It stays where it was as a backup
try {
  if (localStorage.getItem(KEY) === null) store.set(store.get())
} catch {
  // Without storage there was no old total either
}

function save(entries: Outcome[]) {
  return store.set({ ...store.get(), entries })
}

export const outcomes = {
  get: (id: string) => store.get().entries.find((entry) => entry.id === id),
  /** Adds an entry or corrects the one with the same ID. False if the browser couldn't keep it. */
  put: (entry: Omit<Outcome, "time" | "kind"> & { kind?: Outcome["kind"] }) => {
    const { entries } = store.get()
    const old = entries.find(({ id }) => id === entry.id)
    const next: Outcome = { kind: "saving", ...entry, time: old?.time ?? Date.now() }
    return save(old ? entries.map((one) => (one === old ? next : one)) : [next, ...entries])
  },
  restore: (entry: Outcome) => save([entry, ...store.get().entries]),
  remove: (id: string) => save(store.get().entries.filter((entry) => entry.id !== id)),
  /** Keeps the amount but forgets what it was about */
  forget: (id: string) =>
    save(
      store
        .get()
        .entries.map((entry) =>
          entry.id === id ? { ...entry, id: `kept:${entry.id}`, label: "" } : entry
        )
    ),
  /** Another entry, or an old receipt, already has these two totals */
  hasTotals: (before: number, after: number, except: string) =>
    countedReceipts.has(before, after) ||
    store
      .get()
      .entries.some(
        ({ id, totals }) =>
          id !== except && totals?.[0] === toPaise(before) && totals[1] === toPaise(after)
      ),
}

const sum = (entries: Outcome[], kind: Outcome["kind"]) =>
  entries.reduce((total, entry) => total + (entry.kind === kind ? entry.paise : 0), 0)

export function useOutcomes() {
  const { opening, entries } = useDeviceStore(store)
  return {
    opening: toRupees(opening),
    entries,
    /** Rupees saved in real life */
    saved: toRupees(opening + sum(entries, "saving")),
    /** Rupees that were owed and came back */
    recovered: toRupees(sum(entries, "recovered")),
  }
}
