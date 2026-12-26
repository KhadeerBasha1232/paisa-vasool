import { useState } from "react"
import { RiSafe2Line } from "@remixicon/react"

import { CoinRain } from "@/components/coin-rain"
import { PillButton } from "@/components/pill-button"
import { PillLink } from "@/components/pill-link"
import { useLanguage } from "@/hooks/use-language"
import { audioPlayer } from "@/lib/audio-player"
import { countedReceipts, useIsCounted } from "@/lib/counted-receipts"
import { deviceProgress } from "@/lib/device-progress"
import { formatRupees } from "@/lib/format-rupees"
import { paths } from "@/routes/paths"

export interface AddToJarProps {
  before: number
  after: number
  onAdded: () => void
}

/** Puts a real saving in the money jar, once for each pair of bills. */
export function AddToJar({ before, after, onAdded }: AddToJarProps) {
  const { t } = useLanguage()
  const counted = useIsCounted(before, after)
  const [celebrate, setCelebrate] = useState(false)
  // The jar holds whole rupees
  const saved = Math.round(before - after)
  if (saved < 1) return null

  const add = () => {
    deviceProgress.addReal(saved)
    countedReceipts.add(before, after)
    audioPlayer.unlock()
    audioPlayer.coins()
    setCelebrate(true)
    onAdded()
  }

  if (!counted) {
    return (
      <PillButton className="h-auto min-h-12 py-2" onClick={add}>
        <RiSafe2Line /> {t("proofJar")}
      </PillButton>
    )
  }
  return (
    <div className="flex flex-col items-start gap-3">
      {celebrate && <CoinRain />}
      <p role="status" className="leading-relaxed">
        {t("doneSaved", { amount: formatRupees(saved) })}
      </p>
      <PillLink to={paths.progress} tone="light" className="h-auto min-h-12 py-2">
        <RiSafe2Line /> {t("jarTitle")}
      </PillLink>
    </div>
  )
}
