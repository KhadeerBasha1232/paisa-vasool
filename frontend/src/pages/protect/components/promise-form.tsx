import { useState, type FormEvent } from "react"
import { RiAddLine } from "@remixicon/react"

import { ChoiceRow } from "@/components/choice-row"
import { ExactInput } from "@/components/exact-input"
import { PillButton } from "@/components/pill-button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useLanguage } from "@/hooks/use-language"
import { dayFromNow, promises } from "@/lib/promises"
import { EvidenceReader } from "@/pages/protect/components/evidence-reader"
import type { Claim } from "@/types/tools"

const field = "flex flex-col justify-end gap-2"

/** What was read, in the form's terms. "I'll give 2,000" is only a part of what is owed. */
function fromClaims(claims: Claim[]) {
  const promised = claims.find(({ kind }) => kind === "promised")
  const owed = claims.find(({ kind }) => kind === "owed")
  const total = owed?.amount ?? promised?.amount ?? null
  const part = promised?.amount ?? null
  const speaker = promised?.speaker ?? owed?.speaker
  return {
    total,
    next: part !== null && total !== null && part < total ? part : null,
    due: promised?.date ?? "",
    when: promised?.when ?? null,
    direction: speaker === "me" && promised ? ("out" as const) : ("in" as const),
  }
}

/** A new promise. A message or a voice note can fill it in, and the player checks it. */
export function PromiseForm() {
  const { t } = useLanguage()
  const [name, setName] = useState("")
  const [total, setTotal] = useState<number | null>(null)
  const [next, setNext] = useState<number | null>(null)
  const [due, setDue] = useState(() => dayFromNow(7))
  const [direction, setDirection] = useState<"in" | "out">("in")
  const [when, setWhen] = useState<string | null>(null)
  const isReady = Boolean(name.trim() && total) && (next === null || next <= (total ?? 0))

  const fill = (claims: Claim[]) => {
    const found = fromClaims(claims)
    if (found.total === null) return
    setTotal(found.total)
    setNext(found.next)
    setDue(found.due)
    setWhen(found.when)
    setDirection(found.direction)
  }

  const add = (event: FormEvent) => {
    event.preventDefault()
    if (!isReady || !total) return
    promises.add({ name: name.trim(), amount: total, due, direction, next: next || null })
    setName("")
    setTotal(null)
    setNext(null)
    setWhen(null)
  }

  return (
    <>
      <details className="w-full rounded-xl border">
        <summary className="cursor-pointer rounded-xl p-4 font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
          {t("proSay")}
        </summary>
        <div className="flex flex-col gap-3 border-t p-4">
          <EvidenceReader
            label="proSay"
            placeholder="proExample"
            onRead={({ claims }) => fill(claims)}
          />
          <p className="text-sm leading-relaxed text-muted-foreground">{t("billPrivacy")}</p>
        </div>
      </details>
      <form onSubmit={add} className="flex w-full flex-col gap-4">
        <ChoiceRow
          label={t("proDir")}
          options={[
            { value: "in", text: t("proToMe") },
            { value: "out", text: t("proByMe") },
          ]}
          value={direction}
          onChange={setDirection}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className={field}>
            <Label htmlFor="promise-name">
              {t(direction === "in" ? "promiseWho" : "proByMeWho")}
            </Label>
            <Input
              id="promise-name"
              value={name}
              maxLength={40}
              autoComplete="off"
              className="h-11 text-base"
              onChange={(event) => setName(event.target.value)}
            />
          </div>
          <div className={field}>
            <Label htmlFor="promise-amount">{t("proOwed")}</Label>
            <ExactInput id="promise-amount" value={total} onChange={setTotal} />
          </div>
          <div className={field}>
            <Label htmlFor="promise-next" className="leading-snug">
              {t("proNext")}
            </Label>
            <ExactInput id="promise-next" value={next} onChange={setNext} />
          </div>
          <div className={field}>
            <Label htmlFor="promise-due">{t("promiseWhen")}</Label>
            <Input
              id="promise-due"
              type="date"
              value={due}
              className="h-11 text-base"
              onChange={(event) => setDue(event.target.value)}
            />
          </div>
        </div>
        {when && (
          <p role="status" className="text-sm font-medium text-[#b84a00]">
            {t(due ? "proCheckDay" : "proVague", { when })}
          </p>
        )}
        <PillButton type="submit" disabled={!isReady}>
          <RiAddLine /> {t("promiseAdd")}
        </PillButton>
      </form>
    </>
  )
}
