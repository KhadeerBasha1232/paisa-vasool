import {
  RiArrowRightLine,
  RiBillLine,
  RiChatVoiceLine,
  RiFileList3Line,
  RiMoneyRupeeCircleLine,
  RiPhoneLine,
  RiScales3Line,
  RiSearchEyeLine,
  RiShieldCheckLine,
} from "@remixicon/react"

import { CharacterAvatar } from "@/components/characters/character-avatar"
import { DailyChallenge } from "@/components/daily-challenge"
import { LanguagePicker } from "@/components/language-picker"
import { LevelGrid } from "@/components/level-grid"
import { Ornament } from "@/components/ornament"
import { PillLink } from "@/components/pill-link"
import { Tilt } from "@/components/tilt"
import { useLanguage } from "@/hooks/use-language"
import { CallPreview } from "@/pages/landing/components/call-preview"
import { HearSample } from "@/pages/landing/components/hear-sample"
import { HeroCoins } from "@/pages/landing/components/hero-coins"
import { paths } from "@/routes/paths"

const voices = [
  { character: "gym", mood: "happy" },
  { character: "landlord", mood: "hurt" },
  { character: "auto", mood: "angry" },
] as const

export default function LandingPage() {
  const { t } = useLanguage()
  const steps = [
    { icon: RiFileList3Line, title: t("how1Title"), text: t("how1Text") },
    { icon: RiPhoneLine, title: t("how2Title"), text: t("how2Text") },
    { icon: RiMoneyRupeeCircleLine, title: t("how3Title"), text: t("how3Text") },
  ]
  const tools = [
    { icon: RiSearchEyeLine, title: t("checkTitle") },
    { icon: RiChatVoiceLine, title: t("writeTitle") },
    { icon: RiBillLine, title: t("billTitle") },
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
              {t("tagline")}
            </h1>
            <p className="max-w-xl text-lg leading-relaxed short:text-base short:leading-relaxed">
              {t("intro")}
            </p>
            <div className="flex flex-col items-center gap-3 lg:items-start short:mt-2 short:gap-2">
              <PillLink
                to={paths.levels}
                className="h-14 px-8 text-lg short:h-12 short:px-7 short:text-base"
              >
                {t("playFree")} <RiArrowRightLine />
              </PillLink>
              <p className="text-sm">{t("noAccount")}</p>
              <HearSample />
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
          <div className="flex items-center justify-center gap-3 bg-linear-to-br from-saffron to-periwinkle p-8 sm:gap-5 sm:p-12">
            {voices.map(({ character, mood }) => (
              <span key={character} className="group w-1/3 max-w-36 even:-translate-y-5">
                <CharacterAvatar
                  character={character}
                  mood={mood}
                  className="w-full ring-4 ring-white/60"
                />
              </span>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-8">
          <header className="reveal mx-auto max-w-2xl text-center">
            <h2 className="heading text-3xl sm:text-4xl">{t("boardPromo")}</h2>
            <p className="mt-3 text-lg leading-relaxed text-balance text-muted-foreground">
              {t("boardPromoText")}
            </p>
          </header>
          <DailyChallenge />
        </section>

        <section className="reveal flex flex-col items-start gap-6 rounded-xl border bg-card p-6 sm:p-10 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <h2 className="heading text-3xl sm:text-4xl">{t("toolsTitle")}</h2>
            <ul className="mt-4 flex flex-col gap-2.5 text-lg">
              {tools.map(({ icon: Icon, title }) => (
                <li key={title} className="flex gap-3">
                  <Icon className="mt-1 size-5 shrink-0 text-saffron" /> {title}
                </li>
              ))}
            </ul>
          </div>
          <PillLink to={paths.tools} className="shrink-0">
            {t("navTools")} <RiArrowRightLine />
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
