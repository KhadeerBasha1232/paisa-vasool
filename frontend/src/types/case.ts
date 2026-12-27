import type { RightsCardId } from "@/lib/rights"
import type { OwnRole } from "@/types/game"
import type { CheckedBill } from "@/types/tools"

/** What the server understood from the player's words. Anything unclear is null. */
export interface CaseDraft {
  role: OwnRole
  topic: string
  offer: number | null
  target: number | null
  facts: string[]
  /** YYYY-MM-DD */
  date: string | null
}

/** Lines to say. An empty line means the page uses its own written one. */
export interface CasePlan {
  opening: string
  /** `fact` is the place in the case's list of facts */
  points: { fact: number; line: string }[]
  excuses: { they_say: string; you_say: string }[]
  walk_away: string
  message: string
}

/** What official pages say about one kind of problem */
export interface ResearchBrief {
  summary: string
  steps: string[]
  papers: string[]
  /** The page behind each step, or null. Missing in briefs saved before this was kept. */
  step_sources?: (string | null)[]
  summary_source?: string | null
  sources: { url: string; title: string }[]
  /** YYYY-MM-DD, the day the pages were read */
  checked: string
}

/** A real money problem, kept only on this device */
export interface MoneyCase extends CaseDraft {
  id: string
  created: number
  plan: CasePlan | null
  /** The rights cards that fit, once they have been looked up */
  rights?: RightsCardId[]
  research?: ResearchBrief & { language: string }
  /** The furthest the player would go */
  limit: number | null
  /** Best guess at how ready they are: the last rehearsal's percentage */
  rehearsed: number | null
  /** What they agreed on in the end */
  final: number | null
  /** What happened and when, added by the player */
  events?: { id: string; day: string; text: string }[]
  /** Proof they have ready, by the text's name */
  ready?: string[]
  /** The complaint, once they have changed it */
  letter?: string
  /** The first bill, once the player has reviewed it */
  bill?: CheckedBill
  /** Goes up when the facts or amounts change */
  revision?: number
}

export interface PlanRequest {
  language: string
  role: OwnRole
  topic: string
  offer: number
  target: number
  facts: string[]
}
