import type { ScamSign } from "@/types/tools"

export interface LiveCallInfo {
  available: boolean
  languages: string[]
  max_seconds: number
}

export interface LiveLine {
  who: "caller" | "player"
  text: string
}

export type LiveEnding = "player" | "caller" | "time"

export interface LiveCallResult {
  outcome: "paid" | "stayed" | "hung_up" | "gave_up"
  stars: number
  seconds: number
  signs: ScamSign[]
}
