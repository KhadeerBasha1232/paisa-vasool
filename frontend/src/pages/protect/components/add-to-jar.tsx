import { useState } from "react"
import { RiCheckLine, RiSafe2Line } from "@remixicon/react"
import { toast } from "sonner"

import { CoinRain } from "@/components/coin-rain"
import { PillButton } from "@/components/pill-button"
import { PillLink } from "@/components/pill-link"
import { useLanguage } from "@/hooks/use-language"
import { audioPlayer } from "@/lib/audio-player"
import { formatExact } from "@/lib/format-rupees"
import { outcomes, useOutcomes, type Outcome } from "@/lib/outcomes"
import { toPaise } from "@/lib/paise"
import { paths } from "@/routes/paths"

export interface AddToJarProps {
  /** The same ID corrects the same entry, so nothing counts twice */
  id: string
  label: string
  before: number
  after: number
  /** The saving for the same work, in rupees. It can be zero or less. */
  saved: number
  /** "self" when no bill was compared, only the player's word */
  evidence?: Outcome["evidence"]
  /** Closing a case with nothing saved is a result too */
  canClose?: boolean
  onSaved?: () => void
}

/** Puts a real saving in the money jar, or corrects one that is there. */
export function AddToJar({
  id,
  label,
  before,
  after,
  saved,
  evidence = "document",
  canClose = false,
  onSaved,
}: AddToJarProps) {
  const { t } = useLanguage()
  const { entries } = useOutcomes()
  const [celebrate, setCelebrate] = useState(false)
  const [isOther, setIsOther] = useState(false)
  const old = entries.find((entry) => entry.id === id)
  const paise = Math.max(0, toPaise(saved))
  const totals: [number, number] = [toPaise(before), toPaise(after)]
  const isDone =
    old?.paise === paise && old.evidence === evidence && old.totals?.join() === totals.join()

  if (isDone) {
    return (
      <div className="flex flex-col items-start gap-3">
        {celebrate && <CoinRain />}
        <p role="status" className="flex gap-2 leading-relaxed">
          <RiCheckLine className="mt-0.5 size-5 shrink-0 text-gain" />
          {paise > 0 ? t("doneSaved", { amount: formatExact(saved) }) : t("doneNothing")}
        </p>
        <PillLink to={paths.progress} tone="light" className="h-auto min-h-12 py-2">
          <RiSafe2Line /> {t("jarTitle")}
        </PillLink>
      </div>
    )
  }
  if (paise === 0 && !old && !canClose) return null

  const add = () => {
    if (!outcomes.put({ id, label, evidence, paise, totals })) {
      toast.warning(t("storageFailed"))
    }
    if (paise > 0) {
      audioPlayer.unlock()
      audioPlayer.coins()
      setCelebrate(true)
    }
    onSaved?.()
  }

  if (paise > 0 && !isOther && !old && outcomes.hasTotals(before, after, id)) {
    return (
      <div className="flex flex-col items-start gap-3 rounded-xl border border-saffron/40 bg-[#fff6ec] p-4">
        <p className="leading-relaxed">{t("ledgerSame")}</p>
        <PillButton tone="light" onClick={() => setIsOther(true)}>
          {t("ledgerOther")}
        </PillButton>
      </div>
    )
  }
  return (
    <PillButton className="h-auto min-h-12 py-2" onClick={add}>
      <RiSafe2Line /> {paise > 0 ? t("proofJar") : t("caseClose")}
    </PillButton>
  )
}
