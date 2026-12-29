import { RiPhoneFill } from "@remixicon/react"

import { PillButton } from "@/components/pill-button"
import { PillLink } from "@/components/pill-link"
import { useLanguage } from "@/hooks/use-language"
import { useProgress } from "@/hooks/use-progress"
import { story } from "@/lib/story"
import { monthFromBest, monthInSilence, type StoryMonth } from "@/lib/story-rules"
import { paths } from "@/routes/paths"
import type { Briefing } from "@/types/game"
import type { StoryText } from "@/types/story"

export interface MonthActionsProps {
  month: StoryMonth
  text: StoryText["months"][number]
  /** The level's amounts, or null while they load */
  briefing: Briefing | null
}

/** What the player can do this month. */
export function MonthActions({ month, text, briefing }: MonthActionsProps) {
  const { t } = useLanguage()
  const { best } = useProgress()

  if (month.kind === "choice") {
    return (
      <div className="flex flex-col gap-3">
        {text.choices?.map((choice, index) => (
          <PillButton
            key={choice}
            tone="light"
            className="h-auto min-h-13 py-2.5 whitespace-normal"
            onClick={() => story.add({ money: month.costs[index] })}
          >
            {choice}
          </PillButton>
        ))}
      </div>
    )
  }

  const isScam = month.kind === "scam"
  const percent = best[month.level]
  return (
    <div className="flex flex-col gap-3">
      <PillLink to={paths.storyCall(month.level)} className="min-h-13 text-lg">
        <RiPhoneFill /> {t(isScam ? "storyPickUp" : "storyCall")}
      </PillLink>
      {briefing && !isScam && percent > 0 && (
        <PillButton
          tone="light"
          className="h-auto min-h-12 py-2 whitespace-normal"
          onClick={() => story.add(monthFromBest(month, { ...briefing, percent }))}
        >
          {t("storyUseBest", { percent })}
        </PillButton>
      )}
      <button
        type="button"
        disabled={!briefing}
        onClick={() => briefing && story.add(monthInSilence(month, briefing.opening))}
        className="rounded-full py-2 font-medium text-muted-foreground underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {t(isScam ? "storyIgnore" : "storySilent")}
      </button>
    </div>
  )
}
