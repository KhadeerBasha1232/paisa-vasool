import { useState, type FormEvent } from "react"
import { RiSafe2Line } from "@remixicon/react"

import { AddToTotal } from "@/components/add-to-total"
import { CoinRain } from "@/components/coin-rain"
import { PillButton } from "@/components/pill-button"
import { PillLink } from "@/components/pill-link"
import { RupeeInput } from "@/components/rupee-input"
import { Label } from "@/components/ui/label"
import { useLanguage } from "@/hooks/use-language"
import { audioPlayer } from "@/lib/audio-player"
import { cases, keptBy, type ReadyCase } from "@/lib/cases"
import { deviceProgress } from "@/lib/device-progress"
import { formatRupees } from "@/lib/format-rupees"
import { paths } from "@/routes/paths"

/** What really happened. Money kept goes into the jar. */
export function DoneStep({ item }: { item: ReadyCase }) {
  const { t } = useLanguage()
  const [final, setFinal] = useState(item.final)
  const [celebrate, setCelebrate] = useState(false)
  const kept = item.final === null ? 0 : keptBy(item, item.final)

  const save = (event: FormEvent) => {
    event.preventDefault()
    if (final === null) return
    const now = keptBy(item, final)
    // Correcting the amount changes the jar by the difference, so nothing counts twice
    deviceProgress.addReal(now - kept)
    cases.update(item.id, { final })
    if (now > 0) {
      audioPlayer.unlock()
      audioPlayer.coins()
      setCelebrate(true)
    }
  }

  return (
    <div className="flex animate-rise-in flex-col gap-6">
      {celebrate && <CoinRain />}
      <form onSubmit={save} className="flex flex-col gap-4 rounded-xl border bg-card p-5 sm:p-7">
        <h2 className="heading text-3xl">{t("doneTitle")}</h2>
        <div className="flex flex-col gap-2">
          <Label htmlFor="case-final">{t("doneAsk")}</Label>
          <RupeeInput id="case-final" value={final} onChange={setFinal} />
        </div>
        <PillButton type="submit" disabled={final === null || final === item.final}>
          {t("doneSave")}
        </PillButton>
      </form>
      {item.final !== null && (
        <section
          role="status"
          className="flex flex-col items-start gap-4 rounded-xl border border-saffron/30 bg-[#fff8f0] p-5 sm:p-7"
        >
          {kept > 0 && <p className="heading text-5xl tabular-nums">{formatRupees(kept)}</p>}
          <p className="text-lg leading-relaxed">
            {kept > 0 ? t("doneSaved", { amount: formatRupees(kept) }) : t("doneNothing")}
          </p>
          {kept > 0 && <AddToTotal key={kept} amount={kept} />}
          <PillLink to={paths.progress} tone="light">
            <RiSafe2Line /> {t("jarTitle")}
          </PillLink>
        </section>
      )}
    </div>
  )
}
