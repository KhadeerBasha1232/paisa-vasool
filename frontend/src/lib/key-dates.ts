import { createDeviceStore, useDeviceStore } from "@/lib/device-store"
import { newId } from "@/lib/new-id"

export const dateKinds = ["return", "trial", "warranty"] as const
export type DateKind = (typeof dateKinds)[number]

/** A day after which money is lost */
export interface KeyDate {
  id: string
  name: string
  kind: DateKind
  /** YYYY-MM-DD */
  day: string
}

/** How many days early the reminder comes */
const EARLY: Record<DateKind, number> = { return: 1, trial: 2, warranty: 7 }

const isList = (value: unknown): value is KeyDate[] => Array.isArray(value)
const store = createDeviceStore<KeyDate[]>("paisa-vasool-dates", [], isList)

export const keyDates = {
  add: (date: Omit<KeyDate, "id">) =>
    store.set([...store.get(), { ...date, id: newId() }].sort((a, b) => a.day.localeCompare(b.day))),
  remove: (id: string) => store.set(store.get().filter((date) => date.id !== id)),
}

export function useKeyDates() {
  return useDeviceStore(store)
}

/** The day to be reminded, but never one that has passed */
export function reminderDay({ day, kind }: KeyDate, today: string) {
  const early = new Date(`${day}T12:00`)
  early.setDate(early.getDate() - EARLY[kind])
  const text = [early.getFullYear(), early.getMonth() + 1, early.getDate()]
    .map((part) => String(part).padStart(2, "0"))
    .join("-")
  return text < today ? today : text
}
