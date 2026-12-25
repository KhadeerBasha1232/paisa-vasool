import type { TextKey } from "@/hooks/use-language"
import { callHistory, useCallHistory } from "@/lib/call-history"
import { createDeviceStore, useDeviceStore } from "@/lib/device-store"
import type { Skill } from "@/types/game"

export const skillNames: Skill[] = ["proof", "leverage", "people", "plan"]

export const skills: Record<Skill, { name: TextKey; tip: TextKey }> = {
  proof: { name: "skillProof", tip: "tipProof" },
  leverage: { name: "skillLeverage", tip: "tipLeverage" },
  people: { name: "skillPeople", tip: "tipPeople" },
  plan: { name: "skillPlan", tip: "tipPlan" },
}

type Counts = Partial<Record<Skill, number>>

const isCounts = (value: unknown): value is Counts => typeof value === "object" && value !== null
/** Good answers in one-minute rounds */
const quickAnswers = createDeviceStore<Counts>("paisa-vasool-quick", {}, isCounts)

export function addQuickAnswer(skill: Skill) {
  const counts = quickAnswers.get()
  quickAnswers.set({ ...counts, [skill]: (counts[skill] ?? 0) + 1 })
}

/** Each good quick answer adds this much, up to a limit, so calls still matter most */
const QUICK_STEP = 5
const QUICK_LIMIT = 40

/** From 0 to 100 for each skill: what calls won out of what they could, plus quick answers. */
function measure(calls: ReturnType<typeof callHistory.get>, quick: Counts) {
  return skillNames.map((skill) => {
    let won = 0
    let possible = 0
    for (const call of calls) {
      const part = call.skills[skill]
      // As shares, so one expensive call doesn't outweigh all the others
      if (part?.possible) {
        won += part.won / part.possible
        possible += 1
      }
    }
    const fromCalls = possible ? (won / possible) * 100 : 0
    const fromQuick = Math.min(QUICK_LIMIT, (quick[skill] ?? 0) * QUICK_STEP)
    return { skill, value: Math.round(Math.min(100, fromCalls + fromQuick)) }
  })
}

export function useSkillMap() {
  const map = measure(useCallHistory(), useDeviceStore(quickAnswers))
  const ranked = [...map].sort((a, b) => b.value - a.value)
  return { map, started: ranked[0].value > 0, strongest: ranked[0], weakest: ranked[3] }
}
