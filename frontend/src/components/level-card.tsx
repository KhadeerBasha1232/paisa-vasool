import type { CSSProperties } from "react"
import { RiArrowRightLine, RiPhoneFill } from "@remixicon/react"
import { Link } from "react-router"

import { CharacterAvatar } from "@/components/characters/character-avatar"
import { looks } from "@/components/characters/looks"
import { UnknownAvatar } from "@/components/characters/unknown-avatar"
import { useLanguage } from "@/hooks/use-language"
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
  "size-40 translate-y-3 transition-transform duration-300 group-hover:translate-y-1 group-hover:scale-105"

export function LevelCard({ level, best, index = 0 }: LevelCardProps) {
  const { t } = useLanguage()
  const isScam = level.kind === "scam"

  return (
    <Link
      to={paths.briefing(level.id)}
      className="group flex animate-rise-in flex-col overflow-hidden rounded-xl border bg-card transition duration-300 outline-none hover:-translate-y-1 hover:border-primary/25 hover:shadow-sm focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-0 active:scale-[0.98] active:duration-75"
      style={{ "--delay": `${index * 70}ms` } as CSSProperties}
    >
      <span
        className="relative flex h-40 items-end justify-center overflow-hidden"
        style={{ background: isScam ? "#171927" : looks[level.id]?.background }}
      >
        {isScam ? (
          <UnknownAvatar className={portrait} />
        ) : (
          <CharacterAvatar character={level.id} mood="annoyed" bare className={portrait} />
        )}
        {isScam && (
          <span className="absolute end-4 top-4 grid size-9 animate-ring place-items-center rounded-full bg-gain text-white">
            <RiPhoneFill className="size-5" />
          </span>
        )}
      </span>
      <span className="flex flex-1 flex-col gap-1.5 p-5">
        <span className="heading text-2xl">{level.name}</span>
        <span className="flex-1 leading-relaxed text-muted-foreground">{level.teaser}</span>
        <span className="mt-3 flex h-6 items-center gap-3 font-semibold">
          {best === undefined ? (
            <>
              {t("play")}
              <RiArrowRightLine className="size-5 transition-transform group-hover:translate-x-1.5" />
            </>
          ) : (
            <>
              <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary">
                <span className="block h-full rounded-full bg-gain" style={{ width: `${best}%` }} />
              </span>
              <span className="text-sm tabular-nums">
                {t("best")}: {best}%
              </span>
            </>
          )}
        </span>
      </span>
    </Link>
  )
}
