import type { OwnRole } from "@/types/game"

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
