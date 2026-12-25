import { LevelCard } from "@/components/level-card"
import { WakingUp } from "@/components/waking-up"
import { useLanguage } from "@/hooks/use-language"
import { useLevels } from "@/hooks/use-levels"
import { useProgress } from "@/hooks/use-progress"
import type { LevelCard as LevelCardData } from "@/types/game"

export interface LevelGridProps {
  /** A level to leave out, for example the one just played */
  except?: string
  /** Shows everyone if it is left out */
  limit?: number
  /** Shows only these levels */
  only?: (level: LevelCardData) => boolean
}

export function LevelGrid({ except, limit, only = () => true }: LevelGridProps) {
  const { t } = useLanguage()
  const { best } = useProgress()
  const levels = useLevels()

  if (levels === "failed") {
    return <p className="text-center text-muted-foreground">{t("loadFailed")}</p>
  }
  return (
    <div className="flex flex-col gap-5">
      {!levels && <WakingUp />}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
        {levels
          ? levels
              .filter((level) => level.id !== except && level.kind !== "own" && only(level))
              .slice(0, limit)
              .map((level, index) => (
                <LevelCard key={level.id} level={level} best={best[level.id]} index={index} />
              ))
          : Array.from({ length: limit ?? 6 }, (_, index) => (
              <div
                key={index}
                className="h-32 animate-pulse rounded-xl border bg-secondary/60 sm:h-80"
              />
            ))}
      </div>
    </div>
  )
}
