import {
  RiChatVoiceLine,
  RiFireLine,
  RiFlashlightLine,
  RiGlobalLine,
  RiHandCoinLine,
  RiMedalLine,
  RiShieldCheckLine,
  RiStarSmileLine,
  RiSwordLine,
  type RemixiconComponentType,
} from "@remixicon/react"

import type { TextKey } from "@/hooks/use-language"
import type { BadgeId } from "@/types/account"

/** Every badge, from the first one most players earn to the hardest. */
export const badges: { id: BadgeId; icon: RemixiconComponentType; name: TextKey; how: TextKey }[] =
  [
    { id: "first_deal", icon: RiHandCoinLine, name: "badgeFirst", how: "badgeFirstHow" },
    { id: "quick_talker", icon: RiFlashlightLine, name: "badgeQuick", how: "badgeQuickHow" },
    { id: "top_deal", icon: RiStarSmileLine, name: "badgeTop", how: "badgeTopHow" },
    { id: "scam_proof", icon: RiShieldCheckLine, name: "badgeScam", how: "badgeScamHow" },
    { id: "regular", icon: RiFireLine, name: "badgeRegular", how: "badgeRegularHow" },
    { id: "many_tongues", icon: RiGlobalLine, name: "badgeTongues", how: "badgeTonguesHow" },
    { id: "boss_beater", icon: RiSwordLine, name: "badgeBoss", how: "badgeBossHow" },
    { id: "tough_cookie", icon: RiChatVoiceLine, name: "badgeTough", how: "badgeToughHow" },
    { id: "champion", icon: RiMedalLine, name: "badgeChampion", how: "badgeChampionHow" },
  ]
