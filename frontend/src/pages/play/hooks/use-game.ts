import { createContext, use } from "react"

import type { Challenger } from "@/lib/beat-link"
import type { ReadyCase } from "@/lib/cases"
import type { LanguageCode } from "@/lib/languages"
import type { MadeChallenge } from "@/lib/made-challenge"
import type { RoomSeat } from "@/lib/room-seat"
import type {
  Briefing,
  GameEvent,
  GameResult,
  GameState,
  GoodMove,
  Hint,
  OwnSituation,
  Skill,
  Speaker,
  Twist,
} from "@/types/game"
import type { WorkStep } from "@/types/steps"

export type Phase =
  "idle" | "connecting" | "speaking" | "your_turn" | "recording" | "thinking" | "ended"

export type Message =
  | { from: Speaker | "player"; text: string }
  /** Something that changed the call, shown between the lines */
  | { from: "twist"; twist: Twist }

export interface CallOptions {
  hard?: boolean
  /** Only for the rehearsal level */
  own?: OwnSituation
  /** The character's language, when it isn't the player's */
  theirs?: LanguageCode
}

/** Two people playing the same level one after the other on one phone */
export interface Duel {
  names: [string, string]
  /** Filled in as each of them finishes */
  results: GameResult[]
}

/** One of the player's turns, for replaying the call afterwards */
export interface PlayedTurn {
  said: string
  event: GameEvent
  skill: Skill | null
  /** Opens this moment again on the result page */
  checkpoint?: string
}

export interface GameContextValue {
  turns: PlayedTurn[]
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
  /** Help with the next turn. It goes away after that turn. */
  hint: Hint | null
  askingHint: boolean
  askHint: () => void
  hideHint: () => void
  /** The hint's line in the coach's voice. Null when there is no sound. */
  hearHint: () => Promise<string | null>
  /** Whether a private try at the hint has its main point */
  practise: (words: string) => Promise<boolean>
  /** What did the work in the last turn */
  steps: WorkStep[]
  /** The friend whose link opened this level */
  challenger: Challenger | null
  /** The player's own case that this rehearsal is for */
  moneyCase: ReadyCase | null
  /** A character that a friend made */
  made: MadeChallenge | null
  /** The party room this call belongs to */
  room: RoomSeat | null
  /** This call is a month in the story */
  inStory: boolean
  /** This call was sent by someone in the family */
  inDrill: boolean
  duel: Duel | null
  setDuel: (duel: Duel | null) => void
  /** Resolves to true once the call has started */
  startCall: (options?: CallOptions) => Promise<boolean>
  /** Hands-free sends the turn when the player stops. onNobody runs if they never spoke. */
  startTalking: (onNobody?: () => void) => void
  /** Lets go of a turn that hasn't been sent */
  cancelTalking: () => void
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
