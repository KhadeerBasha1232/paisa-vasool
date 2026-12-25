import {
  RiArrowRightLine,
  RiFileList3Line,
  RiMoneyRupeeCircleLine,
  RiPhoneLine,
} from "@remixicon/react"

import { LandlordAvatar } from "@/components/landlord-avatar"
import { LanguagePicker } from "@/components/language-picker"
import { Ornament } from "@/components/ornament"
import { PillLink } from "@/components/pill-link"
import { useLanguage } from "@/hooks/use-language"
import { CallPreview } from "@/pages/landing/components/call-preview"
import { paths } from "@/routes/paths"

export default function LandingPage() {
  const { t } = useLanguage()
  const steps = [
    { icon: RiFileList3Line, title: t("how1Title"), text: t("how1Text") },
    { icon: RiPhoneLine, title: t("how2Title"), text: t("how2Text") },
    { icon: RiMoneyRupeeCircleLine, title: t("how3Title"), text: t("how3Text") },
  ]

  return (
    <>
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-24 px-5 pt-8 pb-20 lg:gap-32 lg:px-8 lg:pt-16">
        <section className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
          <div className="flex min-w-0 flex-col items-center gap-6 text-center lg:items-start lg:text-start">
            <Ornament className="text-white" />
            <p className="font-medium">{t("heroEyebrow")}</p>
            <h1 className="heading text-4xl leading-[1.15] sm:text-5xl lg:text-6xl">
              {t("tagline")}
            </h1>
            <p className="max-w-xl text-lg leading-relaxed">{t("intro")}</p>
            <div className="flex flex-col items-center gap-3 lg:items-start">
              <PillLink to={paths.levels} className="h-14 px-8 text-lg">
                {t("playFree")} <RiArrowRightLine />
              </PillLink>
              <p className="text-sm">{t("noAccount")}</p>
            </div>
          </div>
          <CallPreview />
        </section>

        <section id="how" className="flex scroll-mt-8 flex-col gap-10">
          <h2 className="text-center heading text-3xl sm:text-4xl">{t("howTitle")}</h2>
          <ol className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {steps.map(({ icon: Icon, title, text }, index) => (
              <li key={title} className="flex gap-4 border-t border-primary/15 pt-6 md:flex-col">
                <Icon className="size-8 shrink-0 text-saffron" />
                <div className="min-w-0">
                  <h3 className="text-xl font-semibold">
                    {index + 1}. {title}
                  </h3>
                  <p className="mt-2 leading-relaxed text-muted-foreground">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="grid grid-cols-1 overflow-hidden rounded-xl bg-primary text-primary-foreground lg:grid-cols-2">
          <div className="flex flex-col justify-center gap-4 p-8 sm:p-12">
            <h2 className="heading text-3xl sm:text-4xl">{t("voiceTitle")}</h2>
            <p className="text-lg leading-relaxed opacity-85">{t("voiceText")}</p>
          </div>
          <div className="flex items-end justify-center gap-3 bg-linear-to-br from-saffron to-periwinkle p-8 sm:gap-5 sm:p-12">
            <LandlordAvatar mood="warm" className="w-1/3 max-w-32" />
            <LandlordAvatar mood="hurt" className="w-1/3 max-w-32 -translate-y-6" />
            <LandlordAvatar mood="angry" className="w-1/3 max-w-32" />
          </div>
        </section>

        <section className="grid grid-cols-1 gap-10 md:grid-cols-2">
          {[
            { title: t("fairTitle"), text: t("fairText") },
            { title: t("privateTitle"), text: t("privateText") },
          ].map(({ title, text }) => (
            <div key={title}>
              <h2 className="heading text-3xl">{title}</h2>
              <p className="mt-3 text-lg leading-relaxed text-muted-foreground">{text}</p>
            </div>
          ))}
        </section>

        <section className="flex flex-col items-center gap-6 text-center">
          <h2 className="heading text-3xl sm:text-4xl">{t("languagesTitle")}</h2>
          <LanguagePicker />
        </section>

        <section className="flex flex-col items-center gap-6 text-center">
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
