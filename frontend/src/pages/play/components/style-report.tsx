import { RiSeedlingLine, RiTrophyLine } from "@remixicon/react"

import { useLanguage, type TextKey } from "@/hooks/use-language"
import type { GameResult, Skill } from "@/types/game"

export interface StyleReportProps {
  style: NonNullable<GameResult["style"]>
}

const skills: Record<Skill, { name: TextKey; tip: TextKey }> = {
  proof: { name: "skillProof", tip: "tipProof" },
  leverage: { name: "skillLeverage", tip: "tipLeverage" },
  people: { name: "skillPeople", tip: "tipPeople" },
  plan: { name: "skillPlan", tip: "tipPlan" },
}

/** What the player is good at, and the one habit to work on next. */
export function StyleReport({ style: { strength, weakness } }: StyleReportProps) {
  const { t } = useLanguage()
  if (!strength && !weakness) return null
  return (
    <section className="flex animate-rise-in flex-col gap-3">
      <h2 className="text-lg font-semibold">{t("styleTitle")}</h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {strength && (
          <div className="rounded-lg border bg-card p-4">
            <p className="flex items-center gap-2 text-sm font-medium text-gain">
              <RiTrophyLine className="size-4.5" /> {t("styleBest")}
            </p>
            <p className="mt-1.5 heading text-xl leading-snug">{t(skills[strength].name)}</p>
          </div>
        )}
        {weakness && (
          <div className="rounded-lg border bg-card p-4">
            <p className="flex items-center gap-2 text-sm font-medium text-[#b84a00]">
              <RiSeedlingLine className="size-4.5" /> {t("styleNext")}
            </p>
            <p className="mt-1.5 heading text-xl leading-snug">{t(skills[weakness].name)}</p>
            <p className="mt-1 text-sm leading-snug text-muted-foreground">
              {t(skills[weakness].tip)}
            </p>
          </div>
        )}
      </div>
    </section>
  )
}
