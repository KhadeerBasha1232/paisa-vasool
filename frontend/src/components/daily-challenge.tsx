import { RiArrowRightLine, RiTimeLine } from "@remixicon/react"

import { CharacterAvatar } from "@/components/characters/character-avatar"
import { PillLink } from "@/components/pill-link"
import { useChallenge } from "@/hooks/use-challenge"
import { useLanguage } from "@/hooks/use-language"
import { useLevels } from "@/hooks/use-levels"
import { paths } from "@/routes/paths"

/** Today's level, which is the same for every player. */
export function DailyChallenge() {
  const { t } = useLanguage()
  const challenge = useChallenge()
  const levels = useLevels()
  const level = Array.isArray(levels) && levels.find((item) => item.id === challenge?.level)
  if (!challenge || !level) return null

  const minutes = Math.floor(challenge.seconds_left / 60)
  return (
    <section className="group relative isolate flex animate-rise-in items-center gap-6 overflow-hidden rounded-xl bg-primary p-6 text-primary-foreground sm:p-8">
      <div className="absolute -end-10 -top-24 -z-10 size-80 rounded-full bg-linear-to-br from-saffron to-periwinkle opacity-60 blur-3xl transition-transform duration-700 group-hover:scale-125" />
      <div className="flex min-w-0 flex-1 flex-col items-start gap-3">
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <span className="font-semibold text-[#ffb266]">{t("dailyTitle")}</span>
          <span className="flex items-center gap-1.5 opacity-80">
            <RiTimeLine className="size-4" />
            {t("endsIn", { hours: Math.floor(minutes / 60), minutes: minutes % 60 })}
          </span>
        </p>
        <h2 className="heading text-2xl leading-snug sm:text-3xl">
          {t("dailyText", { name: level.name })}
        </h2>
        <PillLink to={paths.briefing(level.id)} tone="light" className="mt-1">
          {t("takeChallenge")} <RiArrowRightLine />
        </PillLink>
      </div>
      <CharacterAvatar
        character={level.id}
        mood="angry"
        className="hidden size-36 shrink-0 animate-float sm:block"
      />
    </section>
  )
}
