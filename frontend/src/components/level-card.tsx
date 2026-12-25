import type { CSSProperties } from "react"
import { RiArrowRightLine, RiPhoneFill } from "@remixicon/react"
import { Link } from "react-router"

import { CharacterAvatar } from "@/components/characters/character-avatar"
import { backgrounds } from "@/components/characters/looks"
import { UnknownAvatar } from "@/components/characters/unknown-avatar"
import { useLanguage } from "@/hooks/use-language"
import { formatRupees } from "@/lib/format-rupees"
import { cn } from "@/lib/utils"
import { paths } from "@/routes/paths"
import type { LevelCard as Level } from "@/types/game"

export interface LevelCardProps {
  level: Level
  /** The player's best score here, from 0 to 100 */
  best?: number
  /** Place in the list, so cards arrive one after another */
  index?: number
}

const portrait =
  "size-28 translate-y-1 transition-transform duration-300 group-hover:translate-y-0 group-hover:scale-105 sm:size-44"

/** One person to call. A short row on phones and a tall card on wider screens. */
export function LevelCard({ level, best, index = 0 }: LevelCardProps) {
  const { t } = useLanguage()
  const isScam = level.kind === "scam"

  return (
    <Link
      to={paths.briefing(level.id)}
      className="group flex animate-rise-in overflow-hidden rounded-xl border bg-card transition duration-300 outline-none hover:-translate-y-1 hover:border-primary/25 hover:shadow-sm focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-0 active:scale-[0.98] active:duration-75 sm:flex-col"
      style={{ "--delay": `${(index % 9) * 70}ms` } as CSSProperties}
    >
      <span
        className="relative flex w-28 shrink-0 items-end justify-center overflow-hidden sm:h-44 sm:w-auto"
        style={{ background: isScam ? "#171927" : backgrounds[level.id] }}
      >
        {isScam ? (
          <UnknownAvatar className={cn(portrait, "p-3 sm:p-4")} />
        ) : (
          <CharacterAvatar
            character={level.id}
            mood="annoyed"
            bare
            className={cn(portrait, level.is_duo && "z-10 -me-8 sm:-me-12")}
          />
        )}
        {level.is_duo && (
          <CharacterAvatar
            character="partner"
            mood="annoyed"
            bare
            className={cn(portrait, "-ms-8 sm:-ms-12")}
          />
        )}
        {isScam && (
          <span className="absolute end-2 top-2 grid size-8 animate-ring place-items-center rounded-full bg-gain text-white sm:end-4 sm:top-4 sm:size-9">
            <RiPhoneFill className="size-4 sm:size-5" />
          </span>
        )}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1 p-3.5 sm:gap-1.5 sm:p-5">
        {level.featured && (
          <span className="w-fit rounded-sm bg-[#ffd166] px-2 py-0.5 text-xs font-semibold">
            {t("featured")}
          </span>
        )}
        <span className="heading text-xl leading-tight sm:text-2xl">{level.name}</span>
        <span className="flex-1 text-sm leading-snug text-muted-foreground sm:text-base sm:leading-relaxed">
          {level.teaser}
        </span>
        <span className="mt-1.5 flex min-h-6 flex-wrap items-center justify-between gap-x-3 text-sm font-semibold sm:mt-3">
          <span className="tabular-nums">{t("stake", { amount: formatRupees(level.stake) })}</span>
          {best === undefined ? (
            <span className="flex items-center gap-1">
              {t("play")}
              <RiArrowRightLine className="size-4.5 transition-transform group-hover:translate-x-1" />
            </span>
          ) : (
            <span className="text-gain tabular-nums">
              {t("best")}: {best}%
            </span>
          )}
        </span>
        {best !== undefined && (
          <span className="h-1.5 overflow-hidden rounded-full bg-secondary">
            <span className="block h-full rounded-full bg-gain" style={{ width: `${best}%` }} />
          </span>
        )}
      </span>
    </Link>
  )
}
