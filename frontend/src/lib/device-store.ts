import { useSyncExternalStore } from "react"

export interface DeviceStore<T> {
  get: () => T
  set: (value: T) => void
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
  return {
    get: () => current,
    set: (value) => {
      current = value
      try {
        localStorage.setItem(key, JSON.stringify(value))
      } catch {
        // A full or blocked storage only means it's forgotten when the page closes
      }
      listeners.forEach((listener) => listener())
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
