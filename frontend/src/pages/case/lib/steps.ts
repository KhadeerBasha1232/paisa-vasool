import type { TextKey } from "@/hooks/use-language"
import { isReady } from "@/lib/cases"
import type { MoneyCase } from "@/types/case"

export const steps = ["check", "plan", "rehearse", "do", "done"] as const
export type Step = (typeof steps)[number]

export const stepNames: Record<Step, TextKey> = {
  check: "caseStepCheck",
  plan: "caseStepPlan",
  rehearse: "caseStepRehearse",
  do: "caseStepDo",
  done: "caseStepDone",
}

export function isStep(value: string | null): value is Step {
  return steps.includes(value as Step)
}

/** Where to continue a case that was left halfway. */
export function nextStep(item: MoneyCase): Step {
  if (!isReady(item)) return "check"
  if (!item.plan) return "check"
  if (item.final !== null) return "done"
  return item.rehearsed === null ? "plan" : "do"
}

/** Every step after the first one needs a plan. */
export function canOpen(step: Step, item: MoneyCase) {
  return step === "check" || (isReady(item) && item.plan !== null)
}
