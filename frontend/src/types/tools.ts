import type { OwnRole, Skill } from "@/types/game"

/** There is no "safe": a message without these signs can still be a scam */
export type Danger = "high" | "some" | "none"

export type ScamSign =
  "urgency" | "money" | "secret" | "link" | "threat" | "pretend" | "prize" | "secrecy"

export interface ScamCheck {
  danger: Danger
  signs: ScamSign[]
}

export interface Translation {
  text: string
  /** False when an amount may have changed on the way */
  same_numbers: boolean
}

export interface Bill {
  amount: number
  /** Who the bill is probably from, if that is clear */
  role: OwnRole | null
}

/** Something in a bill that is worth asking about. `amount` is how much it may have added. */
export type BillFinding = { amount: number } & (
  | { kind: "sum"; expected: number; printed: number }
  | { kind: "line"; name: string; expected: number; printed: number }
  | { kind: "twice"; name: string }
  | { kind: "service"; name: string }
  | { kind: "tax"; name: string; percent: number; expected: number; printed: number }
)

export interface BillLine {
  name: string
  amount: number
  quantity: number | null
  rate: number | null
}

export interface CheckedBill {
  seller: string
  items: BillLine[]
  charges: { name: string; amount: number; percent: number | null }[]
  discount: number
  total: number | null
  findings: BillFinding[]
}

/** A yearly salary offer, split into certain and uncertain pay */
export interface Offer {
  total: number
  fixed: number
  variable: number
  one_time: number
  aside: number
}

/** An EMI or loan offer. Null where nothing was said or filled in. */
export interface EmiFigures {
  /** The price when paid in full today, or the loan amount */
  price: number | null
  monthly: number | null
  months: number | null
  fee: number | null
  /** Paid on the first day */
  down: number | null
}

export interface ExcuseAnswer {
  said: string
  you_say: string
  then_ask: string
}

/** Where Ask Paisa would go. The names come from backend/app/game/actions.py */
export interface Directions {
  said: string
  action: string
  character: string | null
}

export interface QuickLine {
  key: string
  character: string
  text: string
  better: string
  audio_url: string
}

export interface QuickRound {
  id: string
  lines: QuickLine[]
}

export interface QuickAnswer {
  said: string
  skill: Skill | null
}
