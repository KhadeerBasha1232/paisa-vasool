import { RiAlertLine, RiShieldCheckLine } from "@remixicon/react"

import { useLanguage } from "@/hooks/use-language"

export interface ScamLessonProps {
  lesson: string
  signs: string[]
}

export function ScamLesson({ lesson, signs }: ScamLessonProps) {
  const { t } = useLanguage()
  return (
    <>
      <section className="animate-rise-in rounded-xl bg-primary p-6 text-primary-foreground">
        <h2 className="flex items-center gap-2 font-semibold text-[#ffb266]">
          <RiShieldCheckLine className="size-5" /> {t("lesson")}
        </h2>
        <p className="mt-2 text-lg leading-relaxed">{lesson}</p>
      </section>
      <section className="flex animate-rise-in flex-col gap-3">
        <h2 className="text-lg font-semibold">{t("signs")}</h2>
        <ul className="flex flex-col gap-3">
          {signs.map((sign) => (
            <li key={sign} className="flex items-center gap-3 rounded-lg border bg-card p-4">
              <RiAlertLine className="size-5 shrink-0 text-saffron" /> {sign}
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
