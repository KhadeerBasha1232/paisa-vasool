/** The money in "First Year in the City". Every rupee is decided here, from the calls and choices. */

export const START = 40_000
/** The emergency fund the player dreams of */
export const FUND = 150_000
/** Left over from each month's pay, before anything happens. The first month has no pay yet. */
const MONTHLY = 8_000
/** The rest of a raise goes to tax and living costs */
const KEPT_FROM_RAISE = 0.2

export interface CallMonth {
  kind: "call"
  level: string
  /** Whether the agreed amount comes in or goes out */
  side: "in" | "out"
  /** How often the amount is paid */
  times?: number
  /** Paid anyway, so only what's above it counts */
  usual?: number
}

export type StoryMonth = { spent?: number; extra?: [number, number] } & (
  | CallMonth
  | { kind: "raise"; level: string }
  | { kind: "scam"; level: string }
  /** Two ways to handle it, without a call */
  | { kind: "choice"; costs: [number, number] }
)

export const months: StoryMonth[] = [
  { kind: "call", level: "broker", side: "out" },
  { kind: "call", level: "auto", side: "out", times: 20, extra: [1_500, -500] },
  { kind: "raise", level: "hr" },
  { kind: "call", level: "gym", side: "in" },
  { kind: "call", level: "friend", side: "in", extra: [-6_000, -1_500] },
  { kind: "call", level: "repair", side: "out" },
  { kind: "scam", level: "power" },
  { kind: "call", level: "care", side: "in", spent: 8_000, extra: [-5_000, 0] },
  { kind: "choice", costs: [-9_000, -12_000] },
  { kind: "scam", level: "relative" },
  { kind: "call", level: "boss", side: "out", times: 2, usual: 15_000 },
  { kind: "call", level: "landlord", side: "in" },
]

/** What happened in one month that has been played */
export interface MonthLog {
  /** Money from the call or the choice */
  money: number
  /** Extra pay every month from now on */
  raise?: number
  extra?: number
}

/** How a call ended, in the words of the game's result */
export interface CallEnd {
  outcome: string
  opening: number
  final: number
  gained: number
  possible: number
}

/** Without a deal the player takes what was offered first. */
export function monthFromCall(month: StoryMonth, end: CallEnd): MonthLog {
  if (month.kind === "scam") return { money: end.outcome === "paid" ? -end.possible : 0 }
  if (month.kind === "raise") {
    return { money: 0, raise: Math.round((end.gained / 12) * KEPT_FROM_RAISE) }
  }
  if (month.kind === "choice") return { money: 0 }
  const agreed = end.outcome === "deal" ? end.final : end.opening
  const amount = (agreed - (month.usual ?? 0)) * (month.times ?? 1)
  return { money: month.side === "in" ? amount : -amount }
}

/** Skips the call. Silence means taking the first offer, and a scammer gets no answer. */
export function monthInSilence(month: StoryMonth, opening: number): MonthLog {
  return monthFromCall(month, { outcome: "hung_up", opening, final: opening, gained: 0, possible: 0 })
}

/** Uses a score the player already has on this level instead of a new call. */
export function monthFromBest(
  month: StoryMonth,
  { opening, possible, percent }: { opening: number; possible: number; percent: number }
): MonthLog {
  const gained = Math.round((possible * percent) / 100)
  const better = month.kind === "call" && month.side === "out" ? -gained : gained
  return monthFromCall(month, {
    outcome: "deal",
    opening,
    final: opening + better,
    gained,
    possible,
  })
}

/** The wallet after each month played so far. */
export function wallets(log: MonthLog[]): number[] {
  let wallet = START
  let raise = 0
  return log.map((entry, index) => {
    raise += entry.raise ?? 0
    const pay = index === 0 ? 0 : MONTHLY + raise
    wallet += pay - (months[index].spent ?? 0) + entry.money + (entry.extra ?? 0)
    return wallet
  })
}

/** Which of the four endings fits, best first. */
export function ending(wallet: number): 0 | 1 | 2 | 3 {
  if (wallet >= FUND) return 0
  if (wallet >= FUND * 0.75) return 1
  return wallet >= FUND * 0.5 ? 2 : 3
}
