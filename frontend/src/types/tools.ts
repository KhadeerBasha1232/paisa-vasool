import type { OwnRole, Skill } from "@/types/game"
import type { WorkStep } from "@/types/steps"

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
  review: TranslationReview
}

type Party = "writer" | "reader" | "other" | "none"

/** Whether a translated message still promises the same thing */
export interface TranslationReview {
  /** "unchecked" when the comparison itself failed */
  status: "same" | "different" | "unchecked"
  changed: ("amount" | "payer" | "date" | "condition" | "refusal")[]
  /** What the original says. Null when it couldn't be read. */
  terms: {
    pays: Party
    receives: Party
    date: string | null
    conditional: boolean
    refuses: boolean
  } | null
}

/** What the customer did in one turn of the EMI practice */
export type TrapMove = "months" | "fee" | "down" | "written" | "shorter" | "declines" | "accepts"

/** What the customer did in one turn of the cancellation practice */
export type CancelMove = "later" | "commitment" | "fee" | "written" | "cancels" | "accepts"

/** A statement about money in a chat, a note or a screenshot. Only the player says if it holds. */
export interface Claim {
  id: string
  kind: "owed" | "offered" | "accepted" | "refused" | "promised" | "paid" | "unclear"
  speaker: "me" | "them" | "unknown"
  item: string
  amount: number | null
  /** The words used for the day, and the day itself if they name one */
  when: string | null
  date: string | null
  quote: string
}

export interface Evidence {
  said: string
  claims: Claim[]
  steps: WorkStep[]
}

export type QuotePart = "installation" | "delivery" | "tax"

/** The conditions of a quote, as they are printed on it */
export type QuoteTerms = Record<QuotePart, "included" | "extra" | "unknown"> & {
  warranty_months: number | null
  not_included: string
}

export interface Bill {
  amount: number
  /** Who the bill is probably from, if that is clear */
  role: OwnRole | null
}

/** Something in a bill that is worth asking about. `amount` is how much it may have added. */
export type BillFinding = { amount: number; /** The rows it is about */ rows?: string[] } & (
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

/** One row as it was read. Its amount is null when it couldn't be read. */
export interface BillRow {
  id: string
  kind: "item" | "charge"
  name: string
  amount: number | null
  quantity: number | null
  rate: number | null
  percent: number | null
  /** Left, top, right and bottom on the photo, from 0 to 1 */
  box: [number, number, number, number] | null
  page: number
  /** False when the reader itself wasn't certain */
  sure: boolean
}

export type BillWarning = "partial" | "missing_amount" | "row_limit"

export interface CheckedBill {
  seller: string
  items: BillLine[]
  charges: { name: string; amount: number; percent: number | null }[]
  discount: number
  total: number | null
  findings: BillFinding[]
  rows?: BillRow[]
  /** Why the rows may not be the whole bill */
  warnings?: BillWarning[]
  /** The player compared every row with the paper */
  reviewed?: boolean
  /** Only for a quote */
  terms?: QuoteTerms
  steps?: WorkStep[]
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

/** A new situation for one skill. The better answer comes only after the player's own. */
export type Exercise = Omit<QuickLine, "better"> & { situation: string }

export interface QuickRound {
  id: string
  lines: QuickLine[]
}

export interface QuickAnswer {
  said: string
  skill: Skill | null
  /** Only for an exercise */
  better?: string
}

/** What a spoken summary is made from. Only figures, so no name ever leaves the device. */
export interface WeekFigures {
  kind: "week"
  saved: number
  recovered: number
  due_in: number
  due_out: number
  late: number
  monthly: number
}

export interface QuoteFigures {
  kind: "quotes"
  priority: "low" | "long" | "fast"
  /** Counted from 1, or null while nothing can be called the best */
  best: number | null
  cost: number | null
  warranty_months: number | null
  days: number | null
  gap: number | null
  lowest: number | null
  ask: { place: number; parts: (QuotePart | "warranty" | "days")[] }[]
}

export type SummaryFigures = WeekFigures | QuoteFigures

export interface SpokenSummaryAnswer {
  text: string
  /** Base64 MP3, or null for the words only */
  audio: string | null
  steps: WorkStep[]
}

/** One of our written lines, and where to hear it */
export interface PreparedLine {
  text: string
  audio_url: string
}

/** One person's words in the other person's language */
export interface SpokenTurn {
  said: string
  text: string
  /** False when an amount changed, and then there is no sound */
  same_numbers: boolean
  audio: string | null
  /** Who a price was for, when a group is buying. Only a suggestion until the player agrees. */
  fare?: GroupFareFound | null
  steps: WorkStep[]
}

export interface GroupFareFound {
  amount: number | null
  basis: "each" | "total" | null
  /** The words that said so */
  words: string
  /** Something else has to be paid on top */
  extra: boolean
}

/** Two prices in one sentence. Null where one couldn't be matched to what was said. */
export interface TwoOffers {
  said: string
  collect: number | null
  delivered: number | null
  extra: boolean
  steps: WorkStep[]
}

/** What to say next in a real bargain. Code picked the amount. */
export interface BargainStep {
  asked: number
  move: "offer" | "hold" | "accept"
  amount: number
  line: string
  /** The same line in the other person's language, with its sound */
  theirs: string
  audio: string | null
  steps: WorkStep[]
}

export type SpentKind = "food" | "travel" | "home" | "shopping" | "health" | "fun" | "other"

export interface SpentItem {
  name: string
  /** Null when no amount was heard for sure, so the player fills it in */
  amount: number | null
  kind: SpentKind
}

/** The kinds come from backend/app/sarvam/small_print.py */
export type ClauseKind =
  | "renews"
  | "locked_in"
  | "price_rise"
  | "late_fee"
  | "exit_fee"
  | "no_refund"
  | "deposit"
  | "extra_fee"
  | "can_change"

export interface SmallPrint {
  clauses: { kind: ClauseKind; quote: string }[]
  steps: WorkStep[]
}
