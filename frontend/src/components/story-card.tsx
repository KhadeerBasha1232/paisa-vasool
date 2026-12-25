import { RiArrowRightLine } from "@remixicon/react"

import { CharacterAvatar } from "@/components/characters/character-avatar"
import { PillLink } from "@/components/pill-link"
import { useLanguage } from "@/hooks/use-language"
import { formatRupees } from "@/lib/format-rupees"
import { useStory } from "@/lib/story"
import { FUND, months } from "@/lib/story-rules"
import { paths } from "@/routes/paths"

/** The way into the story, showing the wallet once it has started. */
export function StoryCard() {
  const { t } = useLanguage()
  const { log, wallets } = useStory()
  const wallet = wallets.at(-1)
  return (
    <section className="group relative isolate flex animate-rise-in items-end gap-4 overflow-hidden rounded-xl bg-primary text-primary-foreground">
      <div className="absolute -end-10 -top-24 -z-10 size-80 rounded-full bg-linear-to-br from-saffron to-periwinkle opacity-60 blur-3xl transition-transform duration-700 group-hover:scale-125" />
      <div className="flex min-w-0 flex-1 flex-col items-start gap-3 p-6 sm:p-8">
        <h2 className="heading text-3xl leading-snug sm:text-4xl">{t("storyTitle")}</h2>
        {wallet === undefined ? (
          <p className="max-w-2xl leading-relaxed opacity-90">{t("storyIntro")}</p>
        ) : (
          <>
            <p className="opacity-90 tabular-nums">
              {t("homeStoryNow", {
                month: Math.min(months.length, (log?.length ?? 0) + 1),
                amount: formatRupees(wallet),
              })}
            </p>
            <div className="h-2 w-full max-w-sm overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full rounded-full bg-saffron"
                style={{ width: `${Math.min(100, (wallet / FUND) * 100)}%` }}
              />
            </div>
          </>
        )}
        <PillLink to={paths.story} tone="light" className="mt-1">
          {t(log ? "storyContinue" : "homeStoryStart")} <RiArrowRightLine />
        </PillLink>
      </div>
      <CharacterAvatar
        character="broker"
        mood="happy"
        bare
        className="-ms-10 hidden size-52 shrink-0 self-end sm:block"
      />
    </section>
  )
}
