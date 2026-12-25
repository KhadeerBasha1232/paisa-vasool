export type Mood = "warm" | "hurt" | "annoyed" | "angry" | "happy"

export type GameEvent =
  | "opening"
  | "improved"
  | "stalled"
  | "refused"
  | "offended"
  | "repeat_please"
  | "final_offer"
  | "deal"
  | "walked_away"
  | "hung_up"
  | "pressure"
  | "paid"
  | "stayed"

export interface GameState {
  offer: number
  patience: number
  max_patience: number
  turn: number
  max_turns: number
  status: "active" | "final_offer" | "deal" | "no_deal"
  event: GameEvent
  mood: Mood
}

export interface Fact {
  icon: string
  text: string
}

/** A scam is won by hanging up instead of arguing. */
export type LevelKind = "negotiation" | "scam"

export interface LevelCard {
  id: string
  kind: LevelKind
  name: string
  teaser: string
}

export interface Briefing {
  id: string
  kind: LevelKind
  opening: number
  max_patience: number
  name: string
  character: { name: string; role: string }
  title: string
  situation: string
  goal: string
  facts: Fact[]
}

/** A line recorded in advance. */
export interface PreparedReply {
  text: string
  audio_url: string | null
}

/** A line made during the call, with the audio as base64 MP3. */
export interface LiveReply {
  text: string
  audio: string | null
}

export interface GoodMove {
  id: string
  label: string
  effect: number
}

export interface GameResult {
  outcome: GameEvent
  opening: number
  final: number
  gained: number
  possible: number
  percent: number
  stars: number
  used: (GoodMove & { quote: string })[]
  missed: (GoodMove & { better: string })[]
  /** Only in the scam level */
  lesson?: string
  signs?: string[]
}

export interface StartedGame {
  id: string
  state: GameState
  reply: PreparedReply
  fillers: string[]
}

export interface TurnResponse {
  transcript: string
  state: GameState
  good_moves: GoodMove[]
  /** Null when a live reply is on its way */
  reply: PreparedReply | null
  result: GameResult | null
}

export interface FinishResponse {
  state: GameState
  reply: PreparedReply | null
  result: GameResult
}
