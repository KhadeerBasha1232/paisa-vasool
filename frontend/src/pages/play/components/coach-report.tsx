import {
  RiArrowDownCircleLine,
  RiArrowUpCircleLine,
  RiEmotionSadLine,
  RiPauseCircleLine,
  RiSpeedUpLine,
  RiVoiceprintLine,
} from "@remixicon/react"

import { BeforeAfter } from "@/components/before-after"
import { useLanguage, type TextKey } from "@/hooks/use-language"
import { formatRupees } from "@/lib/format-rupees"
import { SayAgain } from "@/pages/play/components/say-again"
import type { GameResult, Speaking } from "@/types/game"

export interface CoachReportProps {
  level: string
  result: GameResult
}

const tips: Record<NonNullable<Speaking["tip"]>, TextKey> = {
  pause: "coachTipPause",
  sorry: "coachTipSorry",
  fast: "coachTipFast",
  filler: "coachTipFiller",
}
const slips = {
  offended: "coachOffended",
  refused: "coachRefused",
  stalled: "coachStalled",
} as const satisfies Record<string, TextKey>

/** What decided the call, and how it was said. */
export function CoachReport({ level, result }: CoachReportProps) {
  const { t } = useLanguage()
  const { slip, speaking } = result
  const best = result.used
    .filter((move) => move.quote)
    .sort((a, b) => Math.abs(b.effect) - Math.abs(a.effect))[0]
  // The most valuable point that was left out. The player's own facts can't be tried here.
  const open = result.missed
    .filter((move) => !move.id.startsWith("fact_"))
    .sort((a, b) => Math.abs(b.effect) - Math.abs(a.effect))[0]
  const measures = speaking && [
    {
      icon: RiPauseCircleLine,
      label: t("coachPause"),
      value: t("seconds", { count: speaking.pause_before_amount }),
    },
    { icon: RiSpeedUpLine, label: t("coachSpeed"), value: speaking.words_per_minute ?? "–" },
    { icon: RiEmotionSadLine, label: t("coachSorry"), value: speaking.sorries },
    { icon: RiVoiceprintLine, label: t("coachFillers"), value: speaking.fillers },
  ]

  return (
    <section className="flex animate-rise-in flex-col gap-4">
      <h2 className="heading text-2xl">{t("coachTitle")}</h2>
      {best && (
        <div className="flex gap-3 rounded-xl border bg-card p-4">
          <RiArrowUpCircleLine className="mt-0.5 size-6 shrink-0 text-gain" />
          <div className="min-w-0">
            <p className="text-sm text-muted-foreground">{t("coachWon")}</p>
            <p className="mt-1 leading-relaxed break-words">“{best.quote}”</p>
            <p className="mt-1 font-semibold text-gain tabular-nums">
              {formatRupees(Math.abs(best.effect))}
            </p>
          </div>
        </div>
      )}
      {slip && (
        <div className="flex gap-3 rounded-xl border bg-card p-4">
          <RiArrowDownCircleLine className="mt-0.5 size-6 shrink-0 text-destructive" />
          <div className="min-w-0">
            <p className="text-sm text-muted-foreground">{t("coachCost")}</p>
            <p className="mt-1 leading-relaxed break-words">“{slip.quote}”</p>
            <p className="mt-1 text-sm">{t(slips[slip.event])}</p>
          </div>
        </div>
      )}
      {measures && (
        <div className="rounded-xl border bg-card p-4">
          <h3 className="font-semibold">{t("coachSpoke")}</h3>
          <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-4">
            {measures.map(({ icon: Icon, label, value }) => (
              <div key={label} className="min-w-0">
                <dd className="flex items-center gap-1.5 heading text-2xl tabular-nums">
                  <Icon className="size-5 shrink-0 text-saffron" /> {value}
                </dd>
                <dt className="text-sm leading-snug text-muted-foreground">{label}</dt>
              </div>
            ))}
          </dl>
          {speaking.tip && (
            <p className="mt-4 rounded-lg bg-[#fff8f0] p-3 leading-relaxed">
              {t(tips[speaking.tip])}
            </p>
          )}
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{t("coachNote")}</p>
        </div>
      )}
      <BeforeAfter />
      {open && <SayAgain level={level} move={open} />}
    </section>
  )
}
