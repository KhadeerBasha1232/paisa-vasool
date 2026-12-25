import type { BadgeId } from "@/types/account"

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

/** Something that changes the call halfway through */
export type Twist = "good_mood" | "in_a_hurry" | "soft_spot"

/** "partner" is the second character in the boss fight */
export type Speaker = "main" | "partner"

export interface GameState {
  opening: number
  offer: number
  patience: number
  max_patience: number
  turn: number
  max_turns: number
  status: "active" | "final_offer" | "deal" | "no_deal"
  event: GameEvent
  mood: Mood
  twist: Twist | null
  hints_left: number
}

export interface Fact {
  icon: string
  text: string
}

/** A scam is won by hanging up instead of arguing. "own" is a rehearsal with the player's amounts. */
export type LevelKind = "negotiation" | "scam" | "own"

export interface LevelCard {
  id: string
  kind: LevelKind
  name: string
  teaser: string
  /** Rupees that can be won, or lost to the scammer */
  stake: number
  is_duo: boolean
  /** This week's scam */
  featured: boolean
}

export interface Person {
  name: string
  role: string
}

export type OwnRole = "landlord" | "shopkeeper" | "boss" | "company" | "friend"

/** The player's own situation: what they are offered, and what they hope for */
export interface OwnSituation {
  role: OwnRole
  offer: number
  target: number
  /** From My Case: what it's about, and the facts that become the good moves */
  topic?: string
  facts?: { text: string; line: string }[]
}

export interface Briefing {
  id: string
  kind: LevelKind
  opening: number
  possible: number
  max_patience: number
  name: string
  character: Person
  partner: Person | null
  title: string
  situation: string
  goal: string
  facts: Fact[]
}

/** A line recorded in advance. */
export interface PreparedReply {
  text: string
  audio_url: string | null
  speaker?: Speaker
}

/** A line made during the call, with the audio as base64 MP3. */
export interface LiveReply {
  text: string
  audio: string | null
  speaker: Speaker
}

/** One line of a streamed reply: the caption first, then its sound as base64 */
export interface LiveReplyPart {
  text?: string
  speaker?: Speaker
  sound?: string
  mp3?: string
}

export interface Hint {
  text: string
  state: GameState
}

/** The four ways to win an argument */
export type Skill = "proof" | "leverage" | "people" | "plan"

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
  turns: number
  hints: number
  hard: boolean
  style: { strength: Skill | null; weakness: Skill | null } | null
  /** Only for members */
  new_badges?: BadgeId[]
  used: (GoodMove & { quote: string; better: string })[]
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
  /** Whether replies can be heard while they are still being made */
  streams: boolean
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
