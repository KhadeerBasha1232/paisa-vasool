import type { OwnRole, Temper } from "@/types/game"

/** A character that one player makes for another. It lives only in its link. */
export interface MadeChallenge {
  role: OwnRole
  temper: Temper
  topic: string
  offer: number
  target: number
  excuses: string[]
}

export const tempers: Temper[] = ["cheerful", "grumpy", "dramatic"]
const roles: OwnRole[] = ["landlord", "shopkeeper", "boss", "company", "friend"]
export const MAX_EXCUSES = 3
export const MAX_EXCUSE = 120
export const MAX_TOPIC = 60

const KEY = "paisa-vasool-made"

/** Everything goes after the #, which browsers never send to a server. */
export function madeLink({ role, temper, topic, offer, target, excuses }: MadeChallenge) {
  const values = new URLSearchParams({
    role,
    temper,
    topic,
    offer: String(offer),
    target: String(target),
  })
  excuses.forEach((excuse) => values.append("excuse", excuse))
  return `${window.location.origin}/make#${values}`
}

/** Anyone can edit a link, so everything is checked. The server checks the words again. */
export function readMade(hash: string): MadeChallenge | null {
  const values = new URLSearchParams(hash.replace(/^#/, ""))
  const role = roles.find((name) => name === values.get("role"))
  const temper = tempers.find((name) => name === values.get("temper"))
  const offer = Number(values.get("offer"))
  const target = Number(values.get("target"))
  const fits = (amount: number) =>
    Number.isInteger(amount) && (amount === 0 || (amount >= 10 && amount <= 100_000_000))
  if (!role || !temper || !fits(offer) || !fits(target) || Math.abs(offer - target) < 4) return null
  return {
    role,
    temper,
    offer,
    target,
    topic: (values.get("topic") ?? "").trim().slice(0, MAX_TOPIC),
    excuses: values
      .getAll("excuse")
      .map((excuse) => excuse.trim().slice(0, MAX_EXCUSE))
      .filter(Boolean)
      .slice(0, MAX_EXCUSES),
  }
}

/** The challenge being played, so it survives a reload of the call. */
export const madeChallenge = {
  keep: (challenge: MadeChallenge) => sessionStorage.setItem(KEY, madeLink(challenge)),
  get: () => readMade(sessionStorage.getItem(KEY)?.split("#")[1] ?? ""),
}
