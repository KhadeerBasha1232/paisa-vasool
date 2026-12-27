import { useState, type FormEvent } from "react"
import { RiArrowRightLine, RiFileList3Line, RiSafe2Line } from "@remixicon/react"
import { toast } from "sonner"

import { AddToTotal } from "@/components/add-to-total"
import { CoinRain } from "@/components/coin-rain"
import { PillButton } from "@/components/pill-button"
import { PillLink } from "@/components/pill-link"
import { RupeeInput } from "@/components/rupee-input"
import { Label } from "@/components/ui/label"
import { useLanguage } from "@/hooks/use-language"
import { audioPlayer } from "@/lib/audio-player"
import { cases, keptBy, type ReadyCase } from "@/lib/cases"
import { formatExact } from "@/lib/format-rupees"
import { outcomes, useOutcomes } from "@/lib/outcomes"
import { toPaise, toRupees } from "@/lib/paise"
import { paths } from "@/routes/paths"

/** What really happened. Money kept goes into the jar. */
export function DoneStep({ item }: { item: ReadyCase }) {
  const { t } = useLanguage()
  const [final, setFinal] = useState(item.final)
  const [celebrate, setCelebrate] = useState(false)
  const outcomeId = `case:${item.id}`
  const outcome = useOutcomes().entries.find(({ id }) => id === outcomeId)
  const kept = toRupees(outcome?.paise ?? 0)

  const save = (final: number) => {
    const now = keptBy(item, final)
    // The case always has the same entry, so correcting the amount never counts twice
    const entry = { id: outcomeId, label: item.topic, paise: toPaise(now) }
    if (!outcomes.put({ ...entry, evidence: "self" })) toast.warning(t("storageFailed"))
    cases.update(item.id, { final })
    setFinal(final)
    if (now > 0) {
      audioPlayer.unlock()
      audioPlayer.coins()
      setCelebrate(true)
    }
  }

  return (
    <div className="flex animate-rise-in flex-col gap-6">
      {celebrate && <CoinRain />}
      {item.target < item.offer && (
        <section className="flex flex-col items-start gap-3 rounded-xl border bg-card p-5 sm:p-7">
          <h2 className="heading text-3xl">{t("proofLast")}</h2>
          {item.bill && <p className="leading-relaxed">{t("caseCompareText")}</p>}
          <PillLink to={`${paths.proof}?case=${item.id}`} className="h-auto min-h-12 py-2">
            <RiFileList3Line /> {t("caseCompare")}
          </PillLink>
        </section>
      )}
      <form
        onSubmit={(event: FormEvent) => {
          event.preventDefault()
          if (final !== null) save(final)
        }}
        className="flex flex-col gap-4 rounded-xl border bg-card p-5 sm:p-7">
        <h2 className="heading text-3xl">{t("doneTitle")}</h2>
        <div className="flex flex-col gap-2">
          <Label htmlFor="case-final">{t("doneAsk")}</Label>
          <RupeeInput id="case-final" value={final} onChange={setFinal} />
        </div>
        <PillButton type="submit" disabled={final === null || final === item.final}>
          {t("doneSave")}
        </PillButton>
        {item.final === null && (
          <PillButton type="button" tone="light" onClick={() => save(item.offer)}>
            {t("caseClose")}
          </PillButton>
        )}
      </form>
      {item.final !== null && (
        <section
          role="status"
          className="flex flex-col items-start gap-4 rounded-xl border border-saffron/30 bg-[#fff8f0] p-5 sm:p-7"
        >
          {kept > 0 && <p className="heading text-5xl tabular-nums">{formatExact(kept)}</p>}
          <p className="text-lg leading-relaxed">
            {kept > 0 ? t("doneSaved", { amount: formatExact(kept) }) : t("doneNothing")}
          </p>
          {outcome && (
            <p className="text-sm text-muted-foreground">
              {t(outcome.evidence === "document" ? "evidenceDoc" : "evidenceSelf")}
            </p>
          )}
          {kept === 0 && (
            <PillLink to={paths.caseNext(item.id)} className="h-auto min-h-12 py-2">
              {t("nextTitle")} <RiArrowRightLine />
            </PillLink>
          )}
          {kept >= 1 && <AddToTotal key={kept} amount={Math.floor(kept)} />}
          <PillLink to={paths.progress} tone="light">
            <RiSafe2Line /> {t("jarTitle")}
          </PillLink>
        </section>
      )}
    </div>
  )
}
