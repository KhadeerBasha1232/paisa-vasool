import { createDeviceStore, useDeviceStore } from "@/lib/device-store"

const LARGE = "118%"

const isFlag = (value: unknown): value is boolean => typeof value === "boolean"
const store = createDeviceStore("paisa-vasool-large-text", false, isFlag)

/** Every size in the app follows the page's own font size, so one setting is enough. */
function apply() {
  document.documentElement.style.fontSize = store.get() ? LARGE : ""
}

store.subscribe(apply)
apply()

export const setLargeText = store.set

export function useLargeText() {
  return useDeviceStore(store)
}
