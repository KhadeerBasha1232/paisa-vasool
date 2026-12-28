import {
  RiArrowRightLine,
  RiBillLine,
  RiChatVoiceLine,
  RiFileList3Line,
  RiMoneyRupeeCircleLine,
  RiPhoneLine,
  RiPlayCircleLine,
  RiScales3Line,
  RiSearchEyeLine,
  RiShieldCheckLine,
} from "@remixicon/react"
import { Link } from "react-router"

import { CharacterAvatar } from "@/components/characters/character-avatar"
import { DailyChallenge } from "@/components/daily-challenge"
import { LanguagePicker } from "@/components/language-picker"
import { LevelGrid } from "@/components/level-grid"
import { Ornament } from "@/components/ornament"
import { OwnSituationCard } from "@/components/own-situation-card"
import { PillLink } from "@/components/pill-link"
import { ShortGames } from "@/components/short-games"
import { StoryCard } from "@/components/story-card"
import { Tilt } from "@/components/tilt"
import { useLanguage } from "@/hooks/use-language"
import { useCases } from "@/lib/cases"
import { CallPreview } from "@/pages/landing/components/call-preview"
import { HearSample } from "@/pages/landing/components/hear-sample"
import { TalkingFaces } from "@/pages/landing/components/talking-faces"
import { HeroCoins } from "@/pages/landing/components/hero-coins"
import { paths } from "@/routes/paths"

/** Long labels in some languages wrap inside the button instead of stretching the row */
const heroButton = "h-auto min-h-12 min-w-0 shrink px-6 py-2 text-center"

export default function LandingPage() {
  const { t } = useLanguage()
  const openCase = useCases().find(({ final }) => final === null)
  const steps = [
    { icon: RiFileList3Line, title: t("how1Title"), text: t("how1Text") },
    { icon: RiPhoneLine, title: t("how2Title"), text: t("how2Text") },
    { icon: RiMoneyRupeeCircleLine, title: t("how3Title"), text: t("how3Text") },
  ]
  const tools = [
    { icon: RiSearchEyeLine, title: t("tileScam") },
    { icon: RiBillLine, title: t("tileBill") },
    { icon: RiScales3Line, title: t("tileRights") },
    { icon: RiChatVoiceLine, title: t("tileExcuse") },
  ]
  const promises = [
    { icon: RiScales3Line, title: t("fairTitle"), text: t("fairText") },
    { icon: RiShieldCheckLine, title: t("privateTitle"), text: t("privateText") },
  ]

  return (
    <>
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-20 px-5 pt-6 pb-20 lg:gap-28 lg:px-8 lg:pt-0">
        <section className="grid grid-cols-1 items-center gap-4 lg:min-h-[min(calc(100svh-3.875rem),50rem)] lg:grid-cols-[1.15fr_1fr] lg:gap-16">
          <div className="flex min-w-0 animate-rise-in flex-col items-center gap-5 text-center lg:items-start lg:text-start short:gap-3">
            <Ornament className="text-white" />
            <p className="font-medium">{t("heroEyebrow")}</p>
            <h1 className="heading text-4xl leading-[1.15] sm:text-5xl lg:text-[clamp(2rem,6.8svh,3.75rem)]">
              {t("homeTitle")}
            </h1>
            <p className="max-w-xl text-lg leading-relaxed short:text-base short:leading-relaxed">
              {t("homeText")}
            </p>
            <div className="mt-1 flex w-full flex-col gap-2.5 sm:flex-row sm:justify-center lg:justify-start">
              <PillLink to={paths.demo} className={heroButton}>
                <RiPlayCircleLine /> {t("proofTry")}
              </PillLink>
              <PillLink
                to={openCase ? paths.case(openCase.id) : paths.cases}
                tone="light"
                className={heroButton}
              >
                {t(openCase ? "caseContinue" : "homeProblem")} <RiArrowRightLine />
              </PillLink>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm lg:justify-start">
              <Link
                to={paths.levels}
                className="flex items-center gap-1.5 rounded-sm py-1.5 font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <RiPhoneLine className="size-4.5 text-saffron" /> {t("homePlay")}
              </Link>
              <span aria-hidden="true" className="size-1 rounded-full bg-primary/30" />
              <HearSample />
              {/* On phones the next words start a new line, where a dot would dangle */}
              <span
                aria-hidden="true"
                className="hidden size-1 rounded-full bg-primary/30 sm:block"
              />
              <p className="text-muted-foreground">{t("noAccount")}</p>
            </div>
          </div>
          <div className="px-4 pt-8 pb-12 sm:px-0 sm:pt-14 lg:py-16 short:py-10">
            {/* The coins measure this box, so it has to be exactly as big as the card */}
            <div className="relative mx-auto w-full max-w-md">
              <Tilt>
                <CallPreview />
              </Tilt>
              <HeroCoins className="absolute -inset-24 size-[calc(100%+12rem)] max-w-none" />
            </div>
          </div>
        </section>

        <section className="flex flex-col gap-5">
          <StoryCard />
          <h2 className="mt-3 font-semibold">{t("homeToday")}</h2>
          <DailyChallenge />
          <ShortGames illustrated />
        </section>

        <section className="flex flex-col gap-8">
          <h2 className="text-center heading text-3xl sm:text-4xl">{t("levelsTitle")}</h2>
          <LevelGrid limit={6} />
          <PillLink to={paths.levels} tone="light" className="mx-auto">
            {t("allLevels")} <RiArrowRightLine />
          </PillLink>
        </section>

        <section className="flex flex-col gap-10">
          <h2 className="reveal text-center heading text-3xl sm:text-4xl">{t("howTitle")}</h2>
          <ol className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {steps.map(({ icon: Icon, title, text }, index) => (
              <li
                key={title}
                className="group reveal flex gap-4 border-t border-primary/15 pt-6 md:flex-col"
              >
                <Icon className="size-8 shrink-0 text-saffron transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-12" />
                <div className="min-w-0">
                  <h3 className="text-xl font-semibold">
                    {index + 1}. {title}
                  </h3>
                  <p className="mt-2 leading-relaxed text-muted-foreground">{text}</p>
                </div>
              </li>
            ))}
          </ol>
          <PillLink
            to={paths.howItWorks}
            tone="light"
            className="mx-auto h-auto min-h-12 max-w-full py-2 text-center whitespace-normal"
          >
            {t("howPageTitle")} <RiArrowRightLine />
          </PillLink>
        </section>

        <section className="reveal grid grid-cols-1 overflow-hidden rounded-xl bg-primary text-primary-foreground lg:grid-cols-2">
          <div className="flex flex-col justify-center gap-4 p-8 sm:p-12">
            <h2 className="heading text-3xl sm:text-4xl">{t("voiceTitle")}</h2>
            <p className="text-lg leading-relaxed opacity-85">{t("voiceText")}</p>
          </div>
          <TalkingFaces />
        </section>

        <OwnSituationCard />

        <section className="reveal grid grid-cols-1 items-center gap-6 overflow-hidden rounded-xl border bg-card sm:grid-cols-[1fr_auto]">
          <div className="flex min-w-0 flex-col items-start gap-3 p-6 sm:p-10">
            <h2 className="heading text-3xl sm:text-4xl">{t("homeProtectTitle")}</h2>
            <p className="max-w-xl text-lg leading-relaxed">{t("homeProtectText")}</p>
            <PillLink to={paths.family} className="mt-1">
              {t("homeProtectButton")} <RiArrowRightLine />
            </PillLink>
          </div>
          <CharacterAvatar
            character="partner"
            mood="happy"
            bare
            className="size-44 self-end justify-self-center sm:me-8 sm:size-60"
          />
        </section>

        <section className="reveal grid grid-cols-1 items-center gap-6 overflow-hidden rounded-xl border bg-card sm:grid-cols-[auto_1fr]">
          <CharacterAvatar
            character="auto"
            mood="happy"
            bare
            className="size-44 self-end justify-self-center max-sm:order-last sm:ms-8 sm:size-60"
          />
          <div className="flex min-w-0 flex-col items-start gap-3 p-6 sm:p-10">
            <h2 className="heading text-3xl sm:text-4xl">{t("talkTitle")}</h2>
            <p className="max-w-xl text-lg leading-relaxed">{t("talkText")}</p>
            <div className="mt-1 flex flex-wrap gap-3">
              <PillLink to={paths.talk}>
                {t("talkOpen")} <RiArrowRightLine />
              </PillLink>
              <PillLink to={paths.lines} tone="light">
                {t("linesTitle")}
              </PillLink>
            </div>
          </div>
        </section>

        <section className="reveal flex flex-col items-start gap-6 rounded-xl border bg-card p-6 sm:p-10 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <h2 className="heading text-3xl sm:text-4xl">{t("protectTitle")}</h2>
            <ul className="mt-4 flex flex-col gap-2.5 text-lg">
              {tools.map(({ icon: Icon, title }) => (
                <li key={title} className="flex gap-3">
                  <Icon className="mt-1 size-5 shrink-0 text-saffron" /> {title}
                </li>
              ))}
            </ul>
          </div>
          <PillLink to={paths.protect} className="shrink-0">
            {t("navProtect")} <RiArrowRightLine />
          </PillLink>
        </section>

        <section className="grid grid-cols-1 gap-10 md:grid-cols-2">
          {promises.map(({ icon: Icon, title, text }) => (
            <div key={title} className="reveal">
              <Icon className="size-8 text-saffron" />
              <h2 className="mt-3 heading text-3xl">{title}</h2>
              <p className="mt-3 text-lg leading-relaxed text-muted-foreground">{text}</p>
            </div>
          ))}
        </section>

        <section className="flex flex-col items-center gap-6 text-center">
          <h2 className="heading text-3xl sm:text-4xl">{t("languagesTitle")}</h2>
          <LanguagePicker />
        </section>

        <section className="reveal flex flex-col items-center gap-6 text-center">
          <Ornament className="text-saffron" />
          <h2 className="heading text-4xl sm:text-5xl">{t("ctaTitle")}</h2>
          <PillLink to={paths.levels} className="h-14 px-8 text-lg">
            {t("playFree")} <RiArrowRightLine />
          </PillLink>
        </section>
      </main>
      <footer className="mt-auto border-t px-5 py-8 text-center text-sm text-muted-foreground">
        {t("footer")}
      </footer>
    </>
  )
}
