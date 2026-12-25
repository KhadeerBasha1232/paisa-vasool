import { isLanguage, type LanguageCode } from "@/lib/languages"

/** This phone's place in a party room */
export interface RoomSeat {
  code: string
  player: string
  level: string
  language: LanguageCode
}

const SEAT_KEY = "paisa-vasool-room"
const HOST_KEY = "paisa-vasool-room-host"

/** Kept for this tab only, because a room lasts a few minutes. */
export const roomSeat = {
  keep: (seat: RoomSeat) => sessionStorage.setItem(SEAT_KEY, JSON.stringify(seat)),
  get: (): RoomSeat | null => {
    try {
      const seat = JSON.parse(sessionStorage.getItem(SEAT_KEY) ?? "null") as RoomSeat | null
      return seat && isLanguage(seat.language) ? seat : null
    } catch {
      return null
    }
  },
  /** The secret that lets this screen start the room */
  keepHost: (code: string, host: string) =>
    sessionStorage.setItem(HOST_KEY, JSON.stringify([code, host])),
  hostOf: (code: string): string | null => {
    try {
      const [room, host] = JSON.parse(sessionStorage.getItem(HOST_KEY) ?? "[]") as string[]
      return room === code ? host : null
    } catch {
      return null
    }
  },
}
