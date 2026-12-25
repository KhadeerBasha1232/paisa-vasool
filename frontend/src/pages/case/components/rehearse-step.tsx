import { RiArrowRightLine, RiPhoneFill } from "@remixicon/react"

import { CharacterAvatar } from "@/components/characters/character-avatar"
import { backgrounds } from "@/components/characters/looks"
import { OwnVoice } from "@/components/own-voice"
import { PillLink } from "@/components/pill-link"
import { useLanguage } from "@/hooks/use-language"
import type { ReadyCase } from "@/lib/cases"
import { paths } from "@/routes/paths"

/** A practice call where the player's own facts are the good moves. */
export function RehearseStep({ item }: { item: ReadyCase }) {
  const { t } = useLanguage()
  return (
    <div className="flex animate-rise-in flex-col gap-6">
      <section
        className="group flex flex-col items-center overflow-hidden rounded-xl border sm:flex-row sm:items-end"
        style={{ background: backgrounds.own }}
      >
        <div className="flex min-w-0 flex-1 flex-col items-start gap-3 p-6 sm:p-8">
          <h2 className="heading text-3xl">{t("rehearseTitle")}</h2>
          <p className="text-lg leading-relaxed">{t("rehearseText")}</p>
          {item.rehearsed !== null && (
            <p className="font-semibold">{t("rehearseBest", { percent: item.rehearsed })}</p>
          )}
          <PillLink to={paths.rehearse(item.id)}>
            <RiPhoneFill /> {t("rehearseCall")}
          </PillLink>
        </div>
        <CharacterAvatar character="own" mood="warm" bare alive className="size-44 sm:size-56" />
      </section>
      {/* Only our own written lines may be spoken in a cloned voice */}
      <OwnVoice level="own" move="show_proof" />
      <PillLink to={paths.case(item.id, "do")} tone="light">
        {t("caseStepDo")} <RiArrowRightLine />
      </PillLink>
    </div>
  )
}
