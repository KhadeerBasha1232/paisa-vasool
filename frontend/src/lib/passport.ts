import { createDeviceStore, useDeviceStore } from "@/lib/device-store"
import { skills } from "@/lib/skills"
import type { Skill } from "@/types/game"

/** One try at using a skill */
export interface Attempt {
  skill: Skill
  /** The situation it was in */
  scenario: string
  at: number
  passed: boolean
  /** A hint was used, or the player had seen this situation before */
  assisted: boolean
}

export interface SkillRecord {
  skill: Skill
  /** First answers to new situations, with no help */
  tried: number
  passed: number
  /** Times it worked with help */
  helped: number
}

const MOST_KEPT = 200

function isList(value: unknown): value is Attempt[] {
  return (
    Array.isArray(value) &&
    value.every((item) => item && item.skill in skills && typeof item.scenario === "string")
  )
}

const store = createDeviceStore<Attempt[]>("paisa-vasool-passport", [], isList)

export const passport = {
  /** Whether the player has already answered this situation */
  hasSeen: (scenario: string) => store.get().some((attempt) => attempt.scenario === scenario),
  seen: () => [...new Set(store.get().map(({ scenario }) => scenario))],
  add: (attempt: Omit<Attempt, "at">) =>
    store.set([...store.get(), { ...attempt, at: Date.now() }].slice(-MOST_KEPT)),
}

export function usePassport(): SkillRecord[] {
  const attempts = useDeviceStore(store)
  return (Object.keys(skills) as Skill[]).map((skill) => {
    const own = attempts.filter((attempt) => attempt.skill === skill)
    const alone = own.filter(({ assisted }) => !assisted)
    return {
      skill,
      tried: alone.length,
      passed: alone.filter(({ passed }) => passed).length,
      helped: own.filter(({ assisted, passed }) => assisted && passed).length,
    }
  })
}

/** What to try next: a skill never tried alone, then the one that worked least often */
export function nextSkill(records: SkillRecord[]): Skill {
  const share = ({ tried, passed }: SkillRecord) => (tried ? passed / tried : -1)
  return records.reduce((next, record) => (share(record) < share(next) ? record : next)).skill
}
