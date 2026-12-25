import { LevelCard } from "@/components/level-card"
import { WakingUp } from "@/components/waking-up"
import { useAuth } from "@/hooks/use-auth"
import { useLanguage } from "@/hooks/use-language"
import { useLevels } from "@/hooks/use-levels"

export interface LevelGridProps {
  /** A level to leave out, for example the one just played */
  except?: string
  limit?: number
}

export function LevelGrid({ except, limit = 6 }: LevelGridProps) {
  const { t } = useLanguage()
  const { account } = useAuth()
  const levels = useLevels()

  if (levels === "failed") {
    return <p className="text-center text-muted-foreground">{t("loadFailed")}</p>
  }
  return (
    <div className="flex flex-col gap-5">
      {!levels && <WakingUp />}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {levels
          ? levels
              .filter((level) => level.id !== except)
              .slice(0, limit)
              .map((level, index) => (
                <LevelCard
                  key={level.id}
                  level={level}
                  best={account?.best_percent[level.id]}
                  index={index}
                />
              ))
          : Array.from({ length: limit }, (_, index) => (
              <div key={index} className="h-80 animate-pulse rounded-xl border bg-secondary/60" />
            ))}
      </div>
    </div>
  )
}
