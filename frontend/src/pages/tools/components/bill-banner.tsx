import { RiArrowRightLine } from "@remixicon/react"

import { CharacterAvatar } from "@/components/characters/character-avatar"
import { PillLink } from "@/components/pill-link"
import { useLanguage } from "@/hooks/use-language"
import { paths } from "@/routes/paths"

/** Leads to the rehearsal level, where a photo of a bill fills in the amount. */
export function BillBanner() {
  const { t } = useLanguage()
  return (
    <section className="group relative isolate flex animate-rise-in items-center gap-6 overflow-hidden rounded-xl bg-primary p-6 text-primary-foreground sm:p-8">
      <div className="absolute -end-10 -top-24 -z-10 size-80 rounded-full bg-linear-to-br from-saffron to-periwinkle opacity-60 blur-3xl transition-transform duration-700 group-hover:scale-125" />
      <div className="flex min-w-0 flex-1 flex-col items-start gap-3">
        <h2 className="heading text-2xl leading-snug sm:text-3xl">{t("billTitle")}</h2>
        <p className="max-w-2xl leading-relaxed opacity-85">{t("billText")}</p>
        <PillLink to={paths.briefing("own")} tone="light" className="mt-1">
          {t("play")} <RiArrowRightLine />
        </PillLink>
      </div>
      <CharacterAvatar
        character="own"
        mood="happy"
        className="hidden size-36 shrink-0 animate-float sm:block"
      />
    </section>
  )
}
