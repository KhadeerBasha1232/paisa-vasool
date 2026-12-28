import {
  RiArrowRightLine,
  RiFileList3Line,
  RiMoneyRupeeCircleLine,
  RiPhoneLine,
  RiPlayCircleLine,
} from "@remixicon/react"
import { Link } from "react-router"

import { Ornament } from "@/components/ornament"
import { PillLink } from "@/components/pill-link"
import { Tilt } from "@/components/tilt"
import { useLanguage } from "@/hooks/use-language"
import { audioPlayer } from "@/lib/audio-player"
import { useCases } from "@/lib/cases"
import { CallPreview } from "@/pages/landing/components/call-preview"
import { CharacterRow } from "@/pages/landing/components/character-row"
import { Closing } from "@/pages/landing/components/closing"
import { RealLifeCards } from "@/pages/landing/components/real-life-cards"
import { HeroCoins } from "@/pages/landing/components/hero-coins"
import { paths } from "@/routes/paths"

export default function LandingPage() {
  const { t } = useLanguage()
  const openCase = useCases().find(({ final }) => final === null)
  const steps = [
    { icon: RiFileList3Line, title: t("how1Title"), text: t("how1Text") },
    { icon: RiPhoneLine, title: t("how2Title"), text: t("how2Text") },
    { icon: RiMoneyRupeeCircleLine, title: t("how3Title"), text: t("how3Text") },
  ]

  return (
    <>
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-14 px-5 pt-6 pb-14 sm:gap-20 sm:pb-20 lg:gap-28 lg:px-8 lg:pt-0">
        <section className="grid grid-cols-1 items-center gap-4 lg:min-h-[min(calc(100svh-3.875rem),50rem)] lg:grid-cols-[1.15fr_1fr] lg:gap-16">
          <div className="flex min-w-0 animate-rise-in flex-col items-center gap-5 text-center lg:items-start lg:text-start short:gap-3">
            <Ornament className="hidden text-white lg:block" />
            <p className="font-medium">{t("heroEyebrow")}</p>
            <h1 className="heading text-[2.6rem] leading-[1.1] sm:text-6xl lg:text-[clamp(2.75rem,9svh,5rem)] max-sm:[&:lang(ml)]:text-4xl max-sm:[&:lang(ta)]:text-3xl max-sm:[&:lang(ta)]:leading-snug lg:[&:lang(ta)]:text-5xl">
              {t("homeTitle")}
            </h1>
            <p className="max-w-lg text-lg leading-relaxed lg:text-xl short:text-base">
              {t("homeText")}
            </p>
            <div className="mt-1 flex w-full flex-col items-center gap-x-6 gap-y-2 sm:flex-row sm:justify-center lg:justify-start">
              <PillLink
                to={paths.demo}
                state={{ start: true }}
                className="h-auto min-h-14 w-full px-8 py-2 text-center text-lg sm:w-auto"
                onClick={() => audioPlayer.unlock()}
              >
                <RiPlayCircleLine /> {t("proofTry")}
              </PillLink>
              <Link
                to={openCase ? paths.case(openCase.id) : paths.cases}
                className="flex items-center gap-1.5 rounded-sm py-2 font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {t(openCase ? "caseContinue" : "homeProblem")}
                <RiArrowRightLine className="size-4.5" />
              </Link>
            </div>
            <p className="hidden text-sm text-muted-foreground lg:block">{t("noAccount")}</p>
          </div>
          <div className="pt-2 pb-4 sm:pt-10 sm:pb-12 lg:py-16 short:py-10">
            {/* The coins measure this box, so it has to be exactly as big as the card */}
            <div className="relative mx-auto w-full max-w-md">
              <Tilt>
                <CallPreview />
              </Tilt>
              <HeroCoins className="absolute -inset-24 size-[calc(100%+12rem)] max-w-none" />
            </div>
          </div>
        </section>

        <section className="flex flex-col gap-6 sm:gap-8">
          <div className="flex flex-col items-center gap-3 text-center">
            <h2 className="heading text-3xl sm:text-5xl">{t("levelsTitle")}</h2>
            <p className="max-w-2xl leading-relaxed text-muted-foreground sm:text-lg">
              {t("voiceText")}
            </p>
          </div>
          <CharacterRow />
          <PillLink to={paths.levels} tone="light" className="mx-auto">
            {t("allLevels")} <RiArrowRightLine />
          </PillLink>
        </section>

        <section className="flex flex-col gap-6 sm:gap-10">
          <h2 className="reveal text-center heading text-3xl sm:text-5xl">{t("howTitle")}</h2>
          <ol className="grid grid-cols-1 gap-4 sm:gap-8 md:grid-cols-3">
            {steps.map(({ icon: Icon, title, text }, index) => (
              <li
                key={title}
                className="group reveal flex gap-4 border-t border-primary/15 pt-4 sm:pt-6 md:flex-col"
              >
                <Icon className="size-8 shrink-0 text-saffron transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-12" />
                <div className="min-w-0">
                  <h3 className="text-xl font-semibold">
                    {index + 1}. {title}
                  </h3>
                  <p className="mt-1 leading-relaxed text-muted-foreground sm:mt-2">{text}</p>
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

        <section className="flex flex-col gap-6 sm:gap-8">
          <h2 className="reveal text-center heading text-3xl sm:text-5xl">{t("homeReal")}</h2>
          <RealLifeCards />
          <PillLink to={paths.protect} tone="light" className="mx-auto">
            {t("protectTitle")} <RiArrowRightLine />
          </PillLink>
        </section>

        <Closing />
      </main>
      <footer className="mt-auto border-t px-5 py-8 text-center text-sm text-muted-foreground">
        {t("footer")}
      </footer>
    </>
  )
}
