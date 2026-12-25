import { useSyncExternalStore } from "react"

import { useAuth } from "@/hooks/use-auth"
import { deviceProgress } from "@/lib/device-progress"

/** The player's progress: the account's numbers when logged in, this device's otherwise. */
export function useProgress() {
  const { account } = useAuth()
  const device = useSyncExternalStore(deviceProgress.subscribe, deviceProgress.get)
  return {
    ...device,
    saved: account?.total_saved ?? device.saved,
    best: account?.best_percent ?? device.best,
  }
}
