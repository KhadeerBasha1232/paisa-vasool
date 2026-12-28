import type { BadgeId } from "@/types/account"
import type { WorkStep } from "@/types/steps"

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
  /** From a challenge that a friend made */
  temper?: Temper
  excuses?: string[]
}

export type Temper = "cheerful" | "grumpy" | "dramatic"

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
  steps?: WorkStep[]
}

/** One line of a streamed reply: the caption first, then its sound as base64 */
export interface LiveReplyPart {
  text?: string
  speaker?: Speaker
  sound?: string
  mp3?: string
  /** Comes last */
  steps?: WorkStep[]
}

export interface Hint {
  text: string
  /** The same line in the player's language, when the character speaks another one */
  meaning: string | null
  skill: Skill | null
  /** How the character is avoiding an answer, if that is clear */
  barrier: "no_proof" | "fixed" | "delay" | "guilt" | "pressure" | null
  /** Base64 MP3 in the coach's voice, once it was asked for */
  audio: string | null
  state: GameState
}

/** What one turn did */
export interface ReplayOutcome {
  offer: number
  event: GameEvent
  patience: number
  moves: { id: string; label: string; effect: number }[]
}

/** One moment played again, next to what really happened */
export interface Replay {
  said: string
  /** The offer just before that moment */
  before: number
  original: ReplayOutcome
  alternate: ReplayOutcome
  reaction: string
  audio: string | null
  steps: WorkStep[]
}

/** The four ways to win an argument */
export type Skill = "proof" | "leverage" | "people" | "plan"

export interface GoodMove {
  id: string
  label: string
  effect: number
  skill?: Skill
}

/** Worked out from word timings by plain code */
export interface Speaking {
  words_per_minute: number | null
  pause_before_amount: number
  fillers: number
  sorries: number
  tip: "pause" | "sorry" | "fast" | "filler" | null
}

export interface SecondTry {
  said: string
  worked: boolean
  effect: number
  reaction: string
  /** Base64 MP3, or null for captions only */
  audio: string | null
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
  style: {
    strength: Skill | null
    weakness: Skill | null
    /** Rupees won by each skill, out of what it could have won */
    skills: Partial<Record<Skill, { won: number; possible: number }>>
  } | null
  /** How the player spoke. Null when everything was typed. */
  speaking?: Speaking | null
  /** What cost the most patience */
  slip?: { quote: string; event: "offended" | "refused" | "stalled" } | null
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
  steps?: WorkStep[]
  /** Opens this moment again for a few minutes. Only in some levels. */
  checkpoint?: string
}

export interface FinishResponse {
  state: GameState
  reply: PreparedReply | null
  result: GameResult
}
