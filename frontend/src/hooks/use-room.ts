import { useEffect, useState } from "react"

import { ApiError } from "@/lib/api/api-error"
import { roomApi } from "@/lib/api/room-api"
import type { Room } from "@/types/room"

const EVERY_MS = 2000

/** A party room, asked for every two seconds until it's over. "gone" when there is no such room. */
export function useRoom(code: string): Room | "gone" | null {
  const [room, setRoom] = useState<Room | "gone" | null>(null)

  useEffect(() => {
    if (!code) return
    const controller = new AbortController()
    let timer: ReturnType<typeof setTimeout>
    const look = async () => {
      try {
        const next = await roomApi.see(code, controller.signal)
        if (controller.signal.aborted) return
        setRoom(next)
        if (next.stage === "over") return
      } catch (error) {
        if (controller.signal.aborted) return
        if (error instanceof ApiError && error.status === 404) {
          setRoom("gone")
          return
        }
      }
      timer = setTimeout(() => void look(), EVERY_MS)
    }
    void look()
    return () => {
      controller.abort()
      clearTimeout(timer)
    }
  }, [code])

  return room
}
