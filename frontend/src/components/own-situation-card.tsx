import { RiArrowRightLine } from "@remixicon/react"

import { CharacterAvatar } from "@/components/characters/character-avatar"
import { backgrounds } from "@/components/characters/looks"
import { PillLink } from "@/components/pill-link"
import { useLanguage } from "@/hooks/use-language"
import { useLevels } from "@/hooks/use-levels"
import { paths } from "@/routes/paths"

/** Leads to the rehearsal level, where players use their own amounts. */
export function OwnSituationCard() {
  const { t } = useLanguage()
  const levels = useLevels()
  const own = Array.isArray(levels) && levels.find((level) => level.kind === "own")
  if (!own) return null
  return (
    <section
      className="flex items-end overflow-hidden rounded-xl border"
      style={{ background: backgrounds.own }}
    >
      <div className="flex min-w-0 flex-1 flex-col items-start gap-2 p-5 sm:p-8">
        <h2 className="heading text-2xl sm:text-3xl">{own.name}</h2>
        <p className="leading-relaxed">{own.teaser}</p>
        <PillLink to={paths.briefing(own.id)} className="mt-2">
          {t("play")} <RiArrowRightLine />
        </PillLink>
      </div>
      <CharacterAvatar
        character="own"
        mood="warm"
        bare
        className="-ms-6 size-32 sm:me-10 sm:size-52"
      />
    </section>
  )
}
