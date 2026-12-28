/** Everything this app keeps in the browser, as one file the player can save, move or delete. */

const PREFIX = "paisa-vasool"
const APP = "paisa-vasool-backup"

interface Backup {
  app: typeof APP
  version: 1
  saved: Record<string, string>
}

function keys() {
  return Object.keys(localStorage).filter((key) => key.startsWith(PREFIX))
}

function isBackup(value: unknown): value is Backup {
  if (typeof value !== "object" || value === null) return false
  const { app, version, saved } = value as Partial<Backup>
  return (
    app === APP &&
    version === 1 &&
    typeof saved === "object" &&
    saved !== null &&
    Object.entries(saved).every(
      ([key, text]) => key.startsWith(PREFIX) && typeof text === "string"
    )
  )
}

export const myData = {
  /** How many kinds of things are saved here */
  count: () => keys().length,
  backup: () => {
    const saved = Object.fromEntries(keys().map((key) => [key, localStorage.getItem(key) ?? ""]))
    const file: Backup = { app: APP, version: 1, saved }
    return new Blob([JSON.stringify(file)], { type: "application/json" })
  },
  /** The contents of a backup file, or null when it isn't one of ours */
  read: async (file: File): Promise<Backup | null> => {
    try {
      const value: unknown = JSON.parse(await file.text())
      return isBackup(value) ? value : null
    } catch {
      return null
    }
  },
  /** Replaces what is here. If it doesn't fit, everything goes back to how it was. */
  restore: (backup: Backup) => {
    const before = keys().map((key) => [key, localStorage.getItem(key) ?? ""] as const)
    try {
      keys().forEach((key) => localStorage.removeItem(key))
      Object.entries(backup.saved).forEach(([key, text]) => localStorage.setItem(key, text))
      return true
    } catch {
      keys().forEach((key) => localStorage.removeItem(key))
      before.forEach(([key, text]) => localStorage.setItem(key, text))
      return false
    }
  },
  remove: () => keys().forEach((key) => localStorage.removeItem(key)),
}

export type { Backup }
