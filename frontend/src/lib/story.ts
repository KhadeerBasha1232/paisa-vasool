import { createDeviceStore, useDeviceStore } from "@/lib/device-store"
import { monthFromCall, months, wallets, type CallEnd, type MonthLog } from "@/lib/story-rules"

const isLog = (value: unknown): value is MonthLog[] | null => value === null || Array.isArray(value)
/** The months played so far. Null before the story starts. */
const store = createDeviceStore<MonthLog[] | null>("paisa-vasool-story", null, isLog)

export const story = {
  start: () => store.set([]),
  add: (entry: MonthLog) => {
    const log = store.get() ?? []
    if (log.length < months.length) store.set([...log, entry])
  },
  /** Answers the small question that follows some months */
  setExtra: (extra: number) => {
    const log = store.get() ?? []
    store.set(log.map((entry, index) => (index === log.length - 1 ? { ...entry, extra } : entry)))
  },
  /** Adds a call's result, if it belongs to the month being played */
  finishCall: (level: string, end: CallEnd) => {
    const month = months[store.get()?.length ?? 0]
    if (store.get() && month && month.kind !== "choice" && month.level === level) {
      story.add(monthFromCall(month, end))
    }
  },
}

export function useStory() {
  const log = useDeviceStore(store)
  const done = log?.length ?? 0
  const last = done - 1
  return {
    log,
    /** The month being played. It stays on the last one until its small question is answered. */
    current: done,
    asking: last >= 0 && Boolean(months[last].extra) && log?.[last].extra === undefined,
    wallets: wallets(log ?? []),
  }
}
