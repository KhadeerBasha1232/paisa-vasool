import { createDeviceStore, useDeviceStore } from "@/lib/device-store"
import { dayFromNow, daysLate } from "@/lib/promises"

export const HABIT_DAYS = 31

interface HabitProgress {
  /** YYYY-MM-DD */
  started: string
  /** Days that are ticked, from 0 to 30 */
  done: number[]
}

const isProgress = (value: unknown): value is HabitProgress | null =>
  value === null || (typeof value === "object" && "done" in value)
const store = createDeviceStore<HabitProgress | null>("paisa-vasool-31-days", null, isProgress)

export const habit = {
  start: () => store.set({ started: dayFromNow(), done: [] }),
  toggle: (day: number) => {
    const current = store.get()
    if (!current) return
    const done = current.done.includes(day)
      ? current.done.filter((other) => other !== day)
      : [...current.done, day]
    store.set({ ...current, done })
  },
}

/** `today` is the newest day that's open, from 0 to 30. Null before the start. */
export function useHabit() {
  const progress = useDeviceStore(store)
  if (!progress) return null
  const today = Math.min(HABIT_DAYS - 1, Math.max(0, daysLate(progress.started)))
  return { today, done: progress.done }
}
