import { RiSwordLine } from "@remixicon/react"

import { useLanguage } from "@/hooks/use-language"
import type { Challenger } from "@/lib/beat-link"

export interface ChallengerBannerProps {
  challenger: Challenger
  /** The player's own percentage, once the call is over */
  percent?: number
}

/** The score a friend sent, before the call and compared with the player's own after it. */
export function ChallengerBanner({ challenger, percent }: ChallengerBannerProps) {
  const { t } = useLanguage()
  const values = { name: challenger.name || t("aFriend"), percent: challenger.percent }
  const text =
    percent === undefined
      ? t("beatTitle", values)
      : percent > challenger.percent
        ? t("beatWon", values)
        : percent === challenger.percent
          ? t("beatTie", values)
          : t("beatLost", values)
  return (
    <p className="flex animate-pop items-center justify-center gap-3 rounded-lg border bg-card px-4 py-3 font-medium lg:justify-start">
      <RiSwordLine className="size-5 shrink-0 text-saffron" />{" "}
      <span className="min-w-0">{text}</span>
    </p>
  )
}
