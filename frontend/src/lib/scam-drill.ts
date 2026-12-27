import type { DrillCall } from "@/lib/drill"
import type { ScamSign } from "@/types/tools"

/** Which practice call uses the same trick, the clearest sign first */
const calls: [ScamSign, DrillCall][] = [
  ["threat", "scam"],
  ["secrecy", "scam"],
  ["prize", "job"],
  ["secret", "refund"],
  ["link", "power"],
  ["pretend", "relative"],
  ["money", "relative"],
  ["urgency", "power"],
]

/** Picked on this device from the kinds of signs, never from the message itself. */
export function drillFor(signs: ScamSign[]) {
  return calls.find(([sign]) => signs.includes(sign))?.[1] ?? null
}
