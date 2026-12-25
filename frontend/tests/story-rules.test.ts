import assert from "node:assert/strict"
import { test } from "node:test"

import {
  ending,
  monthFromBest,
  monthFromCall,
  monthInSilence,
  months,
  wallets,
  type MonthLog,
} from "../src/lib/story-rules.ts"

/** Opening amount and what can be won, as in backend/app/game/levels.py */
const levels: Record<string, [number, number]> = {
  broker: [24_000, 12_000],
  auto: [300, 150],
  hr: [600_000, 150_000],
  gym: [3_000, 10_000],
  friend: [2_000, 8_000],
  repair: [6_000, 2_500],
  power: [25_000, 25_000],
  care: [1_500, 6_500],
  relative: [20_000, 20_000],
  boss: [22_000, 6_000],
  landlord: [20_000, 28_000],
}

function year(play: (level: string, index: number) => MonthLog, choice: 0 | 1) {
  const log = months.map((month, index) => {
    const entry = month.kind === "choice" ? { money: month.costs[choice] } : play(month.level, index)
    return { ...entry, extra: month.extra?.[choice] }
  })
  return wallets(log).at(-1)!
}

test("a year of perfect calls fills the fund", () => {
  const best = year((level, index) => {
    const [opening, possible] = levels[level]
    return monthFromBest(months[index], { opening, possible, percent: 100 })
  }, 0)
  assert.equal(best, 185_000)
  assert.equal(ending(best), 0)
})

test("a silent year leaves the first offers, and paying scammers costs their full amount", () => {
  const silent = year((level, index) => monthInSilence(months[index], levels[level][0]), 1)
  assert.equal(silent, 82_500)
  const scammed = year((level, index) => {
    if (months[index].kind !== "scam") return monthInSilence(months[index], levels[level][0])
    const [opening, possible] = levels[level]
    return monthFromCall(months[index], { outcome: "paid", opening, final: 0, gained: 0, possible })
  }, 1)
  assert.equal(silent - scammed, 45_000)
  assert.equal(ending(scammed), 3)
})
