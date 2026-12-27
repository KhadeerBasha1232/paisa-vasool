import { useSyncExternalStore } from "react"

export interface DeviceStore<T> {
  get: () => T
  /** False when the browser couldn't keep it, so it lasts only until the page closes */
  set: (value: T) => boolean
  subscribe: (listener: () => void) => () => void
}

/** A value that is kept only in this browser. */
export function createDeviceStore<T>(
  key: string,
  empty: T,
  isValid: (value: unknown) => value is T
): DeviceStore<T> {
  const read = (): T => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(key) ?? "null")
      return isValid(saved) ? saved : empty
    } catch {
      return empty
    }
  }
  let current = read()
  const listeners = new Set<() => void>()
  const tell = () => listeners.forEach((listener) => listener())
  // Another tab changed it. Without this, the next change here would undo theirs
  globalThis.window?.addEventListener("storage", (event) => {
    if (event.key !== key) return
    current = read()
    tell()
  })
  return {
    get: () => current,
    set: (value) => {
      current = value
      let kept = true
      try {
        localStorage.setItem(key, JSON.stringify(value))
      } catch {
        // A full or blocked storage only means it's forgotten when the page closes
        kept = false
      }
      tell()
      return kept
    },
    subscribe: (listener) => {
      listeners.add(listener)
      return () => void listeners.delete(listener)
    },
  }
}

export function useDeviceStore<T>(store: DeviceStore<T>) {
  return useSyncExternalStore(store.subscribe, store.get)
}
