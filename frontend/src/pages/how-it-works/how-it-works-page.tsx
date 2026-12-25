import {
  RiArrowRightLine,
  RiBankCard2Line,
  RiCalendarCheckLine,
  RiFileList3Line,
  RiFireLine,
  RiGroupLine,
  RiImage2Line,
  RiLightbulbFlashLine,
  RiMoneyRupeeCircleLine,
  RiPhoneLine,
  RiQuestionAnswerLine,
  RiSafe2Line,
  RiShieldCheckLine,
  RiSparkling2Line,
  RiStarFill,
  RiSwordLine,
  RiUserVoiceLine,
  type RemixiconComponentType,
} from "@remixicon/react"

import { CharacterAvatar } from "@/components/characters/character-avatar"
import { Ornament } from "@/components/ornament"
import { PillLink } from "@/components/pill-link"
import { useLanguage, type TextKey } from "@/hooks/use-language"
import { HINT_COST, STAR_PERCENT } from "@/lib/scoring"
import { cn } from "@/lib/utils"
import { IntegrationFlows } from "@/pages/how-it-works/components/integration-flows"
import { ModelList } from "@/pages/how-it-works/components/model-list"
import { RuleFlow } from "@/pages/how-it-works/components/rule-flow"
import { SystemMap } from "@/pages/how-it-works/components/system-map"
import { TurnFlow } from "@/pages/how-it-works/components/turn-flow"
import { paths } from "@/routes/paths"

const cast = ["repair", "landlord", "hr", "auto", "caterer"]

const journey: { icon: RemixiconComponentType; title: TextKey; text: TextKey }[] = [
  { icon: RiFileList3Line, title: "how1Title", text: "how1Text" },
  { icon: RiPhoneLine, title: "how2Title", text: "how2Text" },
  { icon: RiMoneyRupeeCircleLine, title: "how3Title", text: "how3Text" },
]

const extras: { icon: RemixiconComponentType; title: TextKey; text: TextKey }[] = [
  { icon: RiCalendarCheckLine, title: "dailyTitle", text: "boardPromoText" },
  { icon: RiUserVoiceLine, title: "extraBoss", text: "extraBossText" },
  { icon: RiShieldCheckLine, title: "featured", text: "extraScamText" },
  { icon: RiQuestionAnswerLine, title: "extraOwn", text: "extraOwnText" },
  { icon: RiSparkling2Line, title: "extraTwist", text: "extraTwistText" },
  { icon: RiFireLine, title: "hardMode", text: "hardText" },
  { icon: RiLightbulbFlashLine, title: "extraHint", text: "extraHintText" },
  { icon: RiGroupLine, title: "duelTitle", text: "duelText" },
  { icon: RiSwordLine, title: "extraBeat", text: "extraBeatText" },
  { icon: RiImage2Line, title: "extraComic", text: "extraComicText" },
  { icon: RiBankCard2Line, title: "realTitle", text: "realText" },
  { icon: RiSafe2Line, title: "jarTitle", text: "jarText" },
]

const promises: { title: TextKey; text: TextKey }[] = [
  { title: "fairTitle", text: "fairText" },
  { title: "privateTitle", text: "privateText" },
  { title: "safeTitle", text: "safeText" },
]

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
        <h2 className={title}>{t("howTitle")}</h2>
        <ol className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_auto_1fr_auto_1fr]">
          {journey.map(({ icon: Icon, title: name, text }, index) => [
            index > 0 && (
              <li
                key={`${name}-arrow`}
                className="grid rotate-90 place-items-center text-saffron md:rotate-0"
                aria-hidden="true"
              >
                <RiArrowRightLine className="size-7" />
              </li>
            ),
            <li key={name} className="reveal rounded-xl border bg-card p-6">
              <Icon className="size-8 text-saffron" />
              <h3 className="mt-3 text-xl font-semibold">
                {index + 1}. {t(name)}
              </h3>
              <p className="mt-2 leading-relaxed text-muted-foreground">{t(text)}</p>
            </li>,
          ])}
        </ol>
      </section>

      <section className={section}>
        <header className="reveal mx-auto max-w-2xl text-center">
          <h2 className="heading text-3xl sm:text-4xl">{t("flowTitle")}</h2>
          <p className="mt-3 text-lg leading-relaxed text-muted-foreground">{t("flowText")}</p>
        </header>
        <TurnFlow />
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
        <h2 className={title}>{t("extrasTitle")}</h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {extras.map(({ icon: Icon, title: name, text }) => (
            <li
              key={name}
              className="group reveal flex gap-4 rounded-xl border bg-card p-5 transition-colors hover:border-primary/25"
            >
              <Icon className="size-7 shrink-0 text-saffron transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-12" />
              <div className="min-w-0">
                <h3 className="font-semibold">{t(name)}</h3>
                <p className="mt-1 leading-relaxed text-muted-foreground">{t(text)}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className={section}>
        <h2 className={title}>{t("modelsTitle")}</h2>
        <ModelList />
      </section>

      <section className={section}>
        <h2 className={title}>{t("flowsTitle")}</h2>
        <IntegrationFlows />
        <PillLink to={paths.protect} tone="light" className="mx-auto">
          {t("navTools")} <RiArrowRightLine />
        </PillLink>
      </section>

      <section className={section}>
        <h2 className={title}>{t("mapTitle")}</h2>
        <SystemMap />
      </section>

      <section className="grid grid-cols-1 gap-10 md:grid-cols-3">
        {promises.map(({ title: name, text }) => (
          <div key={name} className="reveal border-t border-primary/15 pt-6">
            <h2 className="heading text-2xl">{t(name)}</h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">{t(text)}</p>
          </div>
        ))}
      </section>

      <section className="reveal flex flex-col items-center gap-6 text-center">
        <Ornament className="text-saffron" />
        <h2 className="heading text-4xl sm:text-5xl">{t("ctaTitle")}</h2>
        <PillLink to={paths.levels} className="h-14 px-8 text-lg">
          {t("playFree")} <RiArrowRightLine />
        </PillLink>
      </section>
    </main>
  )
}
