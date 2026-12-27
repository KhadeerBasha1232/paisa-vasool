import { createDeviceStore, useDeviceStore } from "@/lib/device-store"
import { isLanguage, type LanguageCode } from "@/lib/languages"
import { paths } from "@/routes/paths"
import type { GameResult } from "@/types/game"

/** Practice calls that can be sent to someone */
export const drillCalls = ["relative", "refund", "scam", "power", "job"] as const
export type DrillCall = (typeof drillCalls)[number]

export type DrillOutcome = "hung_up" | "stayed" | "paid"

export interface DrillResult {
  outcome: DrillOutcome
  seconds: number
}

/** What the sender put into the link */
export interface Drill {
  id: string
  name: string
  from: string
  language: LanguageCode
  call: DrillCall
}

/** The drill on the phone of the person who got the link */
export interface ReceivedDrill extends Drill {
  result: (DrillResult & { amount: number; lesson: string; signs: string[] }) | null
}

/** A drill on the sender's device */
export interface SentDrill extends Drill {
  result: DrillResult | null
}

const MAX_NAME = 24
const outcomes: DrillOutcome[] = ["hung_up", "stayed", "paid"]

const isReceived = (value: unknown): value is ReceivedDrill | null =>
  value === null || (typeof value === "object" && "call" in value)
const isSent = (value: unknown): value is SentDrill[] => Array.isArray(value)

const received = createDeviceStore<ReceivedDrill | null>("paisa-vasool-drill", null, isReceived)
const sent = createDeviceStore<SentDrill[]>("paisa-vasool-family", [], isSent)

/** Anyone can edit an address, so only plain names get through. */
function plainName(name: string | null) {
  return (name ?? "")
    .replace(/[^\p{L}\p{M}\p{N} .'-]/gu, "")
    .trim()
    .slice(0, MAX_NAME)
}

export function isCall(value: string | null): value is DrillCall {
  return drillCalls.includes(value as DrillCall)
}

// Everything goes after the #, which browsers never send to a server
export function drillLink({ id, name, from, language, call }: Drill) {
  const values = new URLSearchParams({ id, name, from, language, call })
  return `${window.location.origin}${paths.drill}#${values}`
}

export function resultLink({ id, name, call, language }: Drill, result: DrillResult) {
  const values = new URLSearchParams({
    id,
    name,
    call,
    language,
    outcome: result.outcome,
    seconds: String(result.seconds),
  })
  return `${window.location.origin}${paths.family}#${values}`
}

function readDrill(values: URLSearchParams): Drill | null {
  const language = values.get("language")
  const call = values.get("call")
  const id = (values.get("id") ?? "").replace(/\W/g, "").slice(0, 16)
  if (!id || !isLanguage(language) || !isCall(call)) return null
  return {
    id,
    language,
    call,
    name: plainName(values.get("name")),
    from: plainName(values.get("from")),
  }
}

export const drill = {
  /** Keeps the drill from a link. The same link opened again keeps its result. */
  receive: (hash: string) => {
    const found = readDrill(new URLSearchParams(hash.slice(1)))
    if (found && received.get()?.id !== found.id) received.set({ ...found, result: null })
    return found
  },
  again: () => {
    const current = received.get()
    if (current) received.set({ ...current, result: null })
  },
  finish: ({ outcome, possible, lesson, signs }: GameResult, seconds: number) => {
    const current = received.get()
    if (!current) return
    received.set({
      ...current,
      result: {
        outcome: outcome === "paid" || outcome === "stayed" ? outcome : "hung_up",
        seconds: Math.max(1, Math.round(seconds)),
        amount: possible,
        lesson: lesson ?? "",
        signs: signs ?? [],
      },
    })
  },
  send: (details: Omit<Drill, "id">) => {
    const made: SentDrill = {
      ...details,
      name: plainName(details.name),
      from: plainName(details.from),
      id: Date.now().toString(36),
      result: null,
    }
    sent.set([made, ...sent.get()])
    return made
  },
  /** Adds a result that came back through a link. */
  addResult: (hash: string) => {
    const values = new URLSearchParams(hash.slice(1))
    const found = readDrill(values)
    const outcome = values.get("outcome") as DrillOutcome
    const seconds = Number(values.get("seconds"))
    if (!found || !outcomes.includes(outcome) || !(seconds >= 1 && seconds < 3600)) return
    const result = { outcome, seconds: Math.round(seconds) }
    const others = sent.get().filter((item) => item.id !== found.id)
    sent.set([{ ...found, result }, ...others])
  },
}

export function useReceivedDrill() {
  return useDeviceStore(received)
}

export function useSentDrills() {
  return useDeviceStore(sent)
}
