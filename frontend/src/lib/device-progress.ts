import type { GameResult } from "@/types/game"

export interface SavingsGoal {
  name: string
  amount: number
}

export interface DeviceProgress {
  /** Practice rupees won on this device */
  saved: number
  /** Best percentage for each level played here */
  best: Record<string, number>
  goal: SavingsGoal | null
  /** Rupees the player says they saved in real life */
  real: number
}

const KEY = "paisa-vasool-progress"
const EMPTY: DeviceProgress = { saved: 0, best: {}, goal: null, real: 0 }

function read(): DeviceProgress {
  try {
    return { ...EMPTY, ...(JSON.parse(localStorage.getItem(KEY) ?? "{}") as DeviceProgress) }
  } catch {
    return EMPTY
  }
}

let current = read()
const listeners = new Set<() => void>()

function update(change: Partial<DeviceProgress>) {
  current = { ...current, ...change }
  localStorage.setItem(KEY, JSON.stringify(current))
  listeners.forEach((listener) => listener())
}

/** Progress kept only in this browser, so guests have a money jar and can unlock hard mode too. */
export const deviceProgress = {
  get: () => current,
  subscribe: (listener: () => void) => {
    listeners.add(listener)
    return () => void listeners.delete(listener)
  },
  addGame: (level: string, { gained, percent }: GameResult) =>
    update({
      saved: current.saved + Math.max(0, gained),
      best: { ...current.best, [level]: Math.max(current.best[level] ?? 0, percent) },
    }),
  setGoal: (goal: SavingsGoal | null) => update({ goal }),
  addReal: (amount: number) => update({ real: current.real + amount }),
}
