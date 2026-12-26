import { RiPhoneFill, RiStarFill } from "@remixicon/react"

import { PillButton } from "@/components/pill-button"
import { PillLink } from "@/components/pill-link"
import { ScamSigns } from "@/components/scam-signs"
import { useLanguage, type TextKey } from "@/hooks/use-language"
import { cn } from "@/lib/utils"
import { paths } from "@/routes/paths"
import type { LiveCallResult } from "@/types/live-call"

export interface LiveResultProps {
  result: LiveCallResult
  onAgain: () => void
}

const words: Record<LiveCallResult["outcome"], { title: TextKey; text: TextKey }> = {
  paid: { title: "livePaid", text: "livePaidText" },
  stayed: { title: "liveStayed", text: "liveStayedText" },
  hung_up: { title: "liveHungUp", text: "liveHungUpText" },
  gave_up: { title: "liveGaveUp", text: "liveGaveUpText" },
}

/** How the call went, and the tricks that were used in it. */
export function LiveResult({ result, onAgain }: LiveResultProps) {
  const { t } = useLanguage()
  const { title, text } = words[result.outcome]
  return (
    <section className="flex animate-rise-in flex-col items-start gap-5 rounded-xl border bg-card p-5 sm:p-6">
      <div className="flex gap-1" role="img" aria-label={`${result.stars} / 3`}>
        {[1, 2, 3].map((star) => (
          <RiStarFill
            key={star}
            className={cn("size-9", star <= result.stars ? "text-[#e59a0c]" : "text-primary/15")}
          />
        ))}
      </div>
      <div>
        <h1 className="heading text-3xl leading-tight sm:text-4xl">{t(title)}</h1>
        <p className="mt-2 text-lg leading-relaxed">{t(text)}</p>
      </div>
      <ScamSigns title={t("liveSigns")} found={result.signs} />
      <div className="flex w-full flex-wrap gap-3">
        <PillButton onClick={onAgain}>
          <RiPhoneFill /> {t("liveAgain")}
        </PillButton>
        <PillLink to={paths.scamCheck} tone="light">
          {t("tileScam")}
        </PillLink>
      </div>
    </section>
  )
}
