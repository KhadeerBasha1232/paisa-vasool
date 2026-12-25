import { createContext, use } from "react"

import type { Briefing, GameResult, GameState, GoodMove } from "@/types/game"

export type Phase =
  "idle" | "connecting" | "speaking" | "your_turn" | "recording" | "thinking" | "ended"

export interface Message {
  from: "character" | "player"
  text: string
}

export interface GameContextValue {
  level: string
  /** The level's text in the current language, or null while it loads */
  briefing: Briefing | null
  phase: Phase
  state: GameState | null
  messages: Message[]
  goodMoves: GoodMove[]
  result: GameResult | null
  /** A turn that didn't get through and can be sent again */
  canRetry: boolean
  micReady: boolean
  /** Resolves to true once the call has started */
  startCall: () => Promise<boolean>
  startTalking: () => void
  stopTalking: () => void
  sendText: (text: string) => void
  retry: () => void
  finish: (action: "accept" | "hang_up") => void
}

export const GameContext = createContext<GameContextValue | null>(null)

export function useGame() {
  const value = use(GameContext)
  if (!value) throw new Error("useGame needs a GameProvider")
  return value
}
