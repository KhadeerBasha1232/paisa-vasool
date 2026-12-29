import { RiArrowRightLine, RiScales3Line, RiShieldCheckLine } from "@remixicon/react"

import { LanguagePicker } from "@/components/language-picker"
import { Ornament } from "@/components/ornament"
import { PillLink } from "@/components/pill-link"
import { useLanguage } from "@/hooks/use-language"
import { paths } from "@/routes/paths"

/** The end of the homepage: pick a language, start, and the two promises. */
export function Closing() {
  const { t } = useLanguage()
  const promises = [
    { icon: RiScales3Line, title: t("fairTitle"), text: t("fairText") },
    { icon: RiShieldCheckLine, title: t("privateTitle"), text: t("privateText") },
  ]
  return (
    <section className="reveal relative isolate flex flex-col items-center gap-6 overflow-hidden rounded-xl border bg-card px-5 pt-10 pb-8 text-center sm:px-10 sm:pt-16 sm:pb-12">
      <div className="absolute inset-x-0 top-0 -z-10 h-96 opacity-70 sunrise" />
      <Ornament className="text-white" />
      <h2 className="heading text-3xl sm:text-5xl">{t("languagesTitle")}</h2>
      <LanguagePicker />
      <PillLink to={paths.levels} className="min-h-14 px-8 text-lg">
        {t("playFree")} <RiArrowRightLine />
      </PillLink>
      <ul className="mt-4 grid w-full max-w-4xl grid-cols-1 gap-5 text-start sm:mt-10 md:grid-cols-2 md:gap-10">
        {promises.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex gap-4">
            <Icon className="size-7 shrink-0 text-saffron" />
            <div className="min-w-0">
              <h3 className="text-lg font-semibold">{title}</h3>
              <p className="mt-1 leading-relaxed text-muted-foreground">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
