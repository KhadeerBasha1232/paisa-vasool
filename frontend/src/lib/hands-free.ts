import { createDeviceStore, useDeviceStore } from "@/lib/device-store"

const store = createDeviceStore<boolean>(
  "paisa-vasool-hands-free",
  false,
  (value): value is boolean => typeof value === "boolean"
)

/** Whether calls listen and send on their own, remembered on this device. */
export function useHandsFree() {
  return [useDeviceStore(store), (on: boolean) => void store.set(on)] as const
}
