import { RiArrowRightLine, RiStarFill } from "@remixicon/react"

import { CharacterAvatar } from "@/components/characters/character-avatar"
import { Ornament } from "@/components/ornament"
import { PillLink } from "@/components/pill-link"
import { useLanguage, type TextKey } from "@/hooks/use-language"
import { HINT_COST, STAR_PERCENT } from "@/lib/scoring"
import { cn } from "@/lib/utils"
import { ChargeList } from "@/pages/how-it-works/components/charge-list"
import { CheatDemo } from "@/pages/how-it-works/components/cheat-demo"
import { FeatureMap } from "@/pages/how-it-works/components/feature-map"
import { IntegrationFlows } from "@/pages/how-it-works/components/integration-flows"
import { Measured } from "@/pages/how-it-works/components/measured"
import { ModelList } from "@/pages/how-it-works/components/model-list"
import { PrivacyList } from "@/pages/how-it-works/components/privacy-list"
import { RealStory } from "@/pages/how-it-works/components/real-story"
import { RuleFlow } from "@/pages/how-it-works/components/rule-flow"
import { SystemMap } from "@/pages/how-it-works/components/system-map"
import { TurnFlow } from "@/pages/how-it-works/components/turn-flow"
import { paths } from "@/routes/paths"

const cast = ["repair", "landlord", "hr", "auto", "caterer"]

const starTitles: TextKey[] = ["title1", "title2", "title3"]

/** Explains the whole app to anyone, from pressing the button to counting the rupees. */
export default function HowItWorksPage() {
  const { t } = useLanguage()
  const section = "flex flex-col gap-8"
  const title = "reveal text-center heading text-3xl sm:text-4xl"

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-20 px-5 pt-6 pb-20 lg:gap-28 lg:px-8 lg:pt-10">
      <header className="flex animate-rise-in flex-col items-center gap-4 text-center">
        <Ornament className="text-white" />
        <h1 className="heading text-4xl sm:text-6xl">{t("howPageTitle")}</h1>
        <p className="max-w-2xl text-lg leading-relaxed text-balance">{t("howPageText")}</p>
        <div className="mt-4 flex justify-center -space-x-4 sm:-space-x-6">
          {cast.map((character, index) => (
            <CharacterAvatar
              key={character}
              character={character}
              mood={index % 2 ? "warm" : "happy"}
              alive
              className={cn(
                "size-18 ring-4 ring-white sm:size-32",
                index === 2 && "z-10 scale-115"
              )}
            />
          ))}
        </div>
      </header>

      <section className={section}>
        <h2 className={title}>{t("howStoryTitle")}</h2>
        <RealStory />
      </section>

      <section className={section}>
        <header className="reveal mx-auto max-w-2xl text-center">
          <h2 className="heading text-3xl sm:text-4xl">{t("flowTitle")}</h2>
          <p className="mt-3 text-lg leading-relaxed text-muted-foreground">{t("flowText")}</p>
        </header>
        <TurnFlow />
      </section>

      <section className={section}>
        <header className="reveal mx-auto max-w-2xl text-center">
          <h2 className="heading text-3xl sm:text-4xl">{t("cheatTitle")}</h2>
          <p className="mt-3 text-lg leading-relaxed text-muted-foreground">{t("cheatText")}</p>
        </header>
        <CheatDemo />
      </section>

      <section className={section}>
        <h2 className={title}>{t("rulesTitle")}</h2>
        <RuleFlow />
      </section>

      <section className="reveal grid grid-cols-1 items-center gap-8 rounded-xl bg-primary p-6 text-primary-foreground sm:p-12 lg:grid-cols-2">
        <div className="min-w-0 break-words">
          <h2 className="heading text-3xl sm:text-4xl">{t("scoreTitle")}</h2>
          <p className="mt-3 text-lg leading-relaxed opacity-85">
            {t("scoreText", { percent: HINT_COST })}
          </p>
        </div>
        <ul className="flex flex-col gap-3">
          {starTitles
            .map((name, index) => (
              <li
                key={name}
                className="flex items-center gap-3 rounded-lg bg-white/10 px-3 py-3 sm:gap-4 sm:px-4 sm:text-lg"
              >
                <span className="flex" aria-label={`${index + 1} / 3`} role="img">
                  {[0, 1, 2].map((star) => (
                    <RiStarFill
                      key={star}
                      className={cn("size-5", star <= index ? "text-[#ffd166]" : "text-white/20")}
                    />
                  ))}
                </span>
                <span className="min-w-0 flex-1 leading-snug break-words">{t(name)}</span>
                <span className="font-semibold tabular-nums">{STAR_PERCENT[index]}%+</span>
              </li>
            ))
            .reverse()}
        </ul>
      </section>

      <section className={section}>
        <h2 className={title}>{t("areasTitle")}</h2>
        <FeatureMap />
      </section>

      <section className={section}>
        <header className="reveal mx-auto max-w-2xl text-center">
          <h2 className="heading text-3xl sm:text-4xl">{t("chargeTitle")}</h2>
          <p className="mt-3 text-lg leading-relaxed text-muted-foreground">{t("chargeText")}</p>
        </header>
        <ChargeList />
      </section>

      <section className={section}>
        <h2 className={title}>{t("modelsTitle")}</h2>
        <ModelList />
      </section>

      <section className={section}>
        <h2 className={title}>{t("flowsTitle")}</h2>
        <IntegrationFlows />
      </section>

      <section className={section}>
        <h2 className={title}>{t("mapTitle")}</h2>
        <SystemMap />
      </section>

      <section className={section}>
        <h2 className={title}>{t("measuredTitle")}</h2>
        <Measured />
        <p className="text-center text-sm text-muted-foreground">{t("measureNote")}</p>
      </section>

      <section className={section}>
        <h2 className={title}>{t("privateTitle")}</h2>
        <PrivacyList />
      </section>

      <section className="reveal mx-auto max-w-2xl text-center">
        <h2 className="heading text-3xl">{t("safeTitle")}</h2>
        <p className="mt-3 text-lg leading-relaxed text-muted-foreground">{t("safeText")}</p>
      </section>

      <section className="reveal flex flex-col items-center gap-6 text-center">
        <Ornament className="text-saffron" />
        <h2 className="heading text-4xl sm:text-5xl">{t("ctaTitle")}</h2>
        <PillLink to={paths.levels} className="min-h-14 px-8 text-lg">
          {t("playFree")} <RiArrowRightLine />
        </PillLink>
      </section>
    </main>
  )
}
