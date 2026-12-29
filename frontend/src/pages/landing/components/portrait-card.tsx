import { RiArrowRightLine } from "@remixicon/react"
import { Link } from "react-router"

import { CharacterAvatar } from "@/components/characters/character-avatar"
import { backgrounds } from "@/components/characters/looks"
import { UnknownAvatar } from "@/components/characters/unknown-avatar"
import { useLanguage } from "@/hooks/use-language"
import { formatRupees } from "@/lib/format-rupees"
import { cn } from "@/lib/utils"
import { paths } from "@/routes/paths"
import type { LevelCard } from "@/types/game"

export interface PortraitCardProps {
  level: LevelCard
  /** Today's challenge, the same for every player */
  isToday?: boolean
}

/** A big portrait of one person to call. */
export function PortraitCard({ level, isToday = false }: PortraitCardProps) {
  const { t } = useLanguage()
  const isScam = level.kind === "scam"
  const tag = isScam ? t("practiceCall") : isToday ? t("dailyTitle") : null
  const portrait =
    "absolute -bottom-3 left-1/2 aspect-square h-9/10 max-h-60 -translate-x-1/2 transition-transform duration-500 group-hover:scale-105 sm:max-h-68"

  return (
    <Link
      to={paths.briefing(level.id)}
      className={cn(
        "group relative flex h-[26rem] w-64 flex-col overflow-hidden rounded-xl border p-5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:h-[29rem] sm:w-72",
        isScam && "text-white"
      )}
      style={{ background: isScam ? "#171927" : backgrounds[level.id] }}
    >
      {tag && (
        <span
          className={cn(
            "mb-2 w-fit rounded-sm px-2 py-0.5 text-xs font-semibold",
            isScam ? "bg-white/15" : "bg-primary text-primary-foreground"
          )}
        >
          {tag}
        </span>
      )}
      <span className="heading text-2xl leading-tight sm:text-3xl">{level.name}</span>
      <span className="mt-1.5 leading-snug opacity-85">{level.teaser}</span>
      {/* Takes the room left under the words, so long ones never run behind the picture */}
      <span className="relative -mx-5 -mb-5 min-h-0 flex-1">
        {isScam ? (
          <UnknownAvatar className={cn(portrait, "p-8")} />
        ) : (
          <CharacterAvatar character={level.id} mood="annoyed" bare className={portrait} />
        )}
      </span>
      <span className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 rounded-lg bg-card/90 px-3 py-2 text-sm font-semibold text-foreground tabular-nums backdrop-blur-sm">
        {t("stake", { amount: formatRupees(level.stake) })}
        <RiArrowRightLine className="size-5 shrink-0 transition-transform group-hover:translate-x-1" />
      </span>
    </Link>
  )
}
