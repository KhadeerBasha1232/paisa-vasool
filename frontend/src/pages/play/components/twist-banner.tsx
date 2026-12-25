import { RiHeart3Fill, RiSparkling2Fill, RiTimerFlashLine } from "@remixicon/react"

import { useLanguage, type TextKey } from "@/hooks/use-language"
import type { Twist } from "@/types/game"

export interface TwistBannerProps {
  twist: Twist
}

const twists: Record<Twist, { icon: typeof RiHeart3Fill; text: TextKey }> = {
  good_mood: { icon: RiSparkling2Fill, text: "twistMood" },
  in_a_hurry: { icon: RiTimerFlashLine, text: "twistHurry" },
  soft_spot: { icon: RiHeart3Fill, text: "twistSoft" },
}

/** Tells the player that something just changed on the other side of the call. */
export function TwistBanner({ twist }: TwistBannerProps) {
  const { t } = useLanguage()
  const { icon: Icon, text } = twists[twist]
  return (
    <p
      role="status"
      className="flex shrink-0 animate-pop items-center gap-2 rounded-lg bg-[#fff1cc] px-3 py-2 text-sm font-medium"
    >
      <Icon className="size-4.5 shrink-0 text-[#b86e00]" /> {t(text)}
    </p>
  )
}
