import { useState } from "react"
import { RiRefreshLine, RiShareLine } from "@remixicon/react"
import { toast } from "sonner"

import { CoinRain } from "@/components/coin-rain"
import { Ornament } from "@/components/ornament"
import { PillButton } from "@/components/pill-button"
import { useLanguage } from "@/hooks/use-language"
import { formatRupees } from "@/lib/format-rupees"
import { shareText } from "@/lib/share"
import { story } from "@/lib/story"
import { ending } from "@/lib/story-rules"
import type { StoryText } from "@/types/story"

export interface StoryEndingProps {
  wallet: number
  text: StoryText
}

/** One of four endings, chosen by what the player kept. */
export function StoryEnding({ wallet, text }: StoryEndingProps) {
  const { t } = useLanguage()
  const [asking, setAsking] = useState(false)
  const place = ending(wallet)
  const { title, text: words } = text.endings[place]

  const share = async () => {
    try {
      const url = `${window.location.origin}/story`
      const done = await shareText(`${t("storyShare", { amount: formatRupees(wallet) })} ${url}`)
      if (done === "copied") toast.success(t("copied"))
    } catch {
      toast.error(t("toolFailed"))
    }
  }

  return (
    <section className="flex animate-rise-in flex-col items-center gap-5 rounded-xl bg-primary p-7 text-center text-primary-foreground sm:p-10">
      {place < 2 && <CoinRain />}
      <Ornament className="text-[#ffb266]" />
      <h2 className="heading text-4xl">{title}</h2>
      <p className="max-w-lg text-lg leading-relaxed opacity-90">{words}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <PillButton tone="light" onClick={() => void share()}>
          <RiShareLine /> {t("share")}
        </PillButton>
        <PillButton tone="light" onClick={() => setAsking(true)}>
          <RiRefreshLine /> {t("storyAgain")}
        </PillButton>
      </div>
      {asking && (
        <div role="alertdialog" className="flex flex-wrap items-center justify-center gap-3">
          <p>{t("storyAgainText")}</p>
          <PillButton tone="danger" className="min-h-10 text-sm" autoFocus onClick={story.start}>
            {t("storyStart")}
          </PillButton>
          <PillButton tone="light" className="min-h-10 text-sm" onClick={() => setAsking(false)}>
            {t("cancel")}
          </PillButton>
        </div>
      )}
    </section>
  )
}
