import { RiParentLine, RiPhoneLine } from "@remixicon/react"

import { PillLink } from "@/components/pill-link"
import { useLanguage } from "@/hooks/use-language"
import { useLevels } from "@/hooks/use-levels"
import { languages } from "@/lib/languages"
import { drillFor } from "@/lib/scam-drill"
import { paths } from "@/routes/paths"
import type { ScamSign } from "@/types/tools"

const MAX_LESSONS = 2

/** After a warning: a made-up call with the same trick, for the player or for someone at home. */
export function ScamPractice({ signs }: { signs: ScamSign[] }) {
  const { t, language } = useLanguage()
  const levels = useLevels()
  const call = drillFor(signs)
  if (!call) return null
  const name = Array.isArray(levels) && levels.find((level) => level.id === call)?.name

  return (
    <section className="flex w-full flex-col items-start gap-3 rounded-xl border border-saffron/30 bg-[#fff8f0] p-4 sm:p-5">
      <div>
        <h3 className="text-xl font-semibold">{t("immTitle")}</h3>
        <p className="mt-1 leading-relaxed">{t("immText")}</p>
      </div>
      <p className="text-sm font-medium text-muted-foreground">
        {name && `${name} · `}
        <span className="font-names">{languages.find(({ code }) => code === language)?.name}</span>
      </p>
      <div>
        <h4 className="font-semibold">{t("immLesson")}</h4>
        <ul className="mt-1.5 flex list-disc flex-col gap-1.5 ps-5 leading-relaxed">
          {signs.slice(0, MAX_LESSONS).map((sign) => (
            <li key={sign}>{t(`tactic_${sign}`)}</li>
          ))}
        </ul>
      </div>
      <div className="flex flex-wrap gap-3">
        <PillLink to={paths.briefing(call)} className="h-auto min-h-12 py-2">
          <RiPhoneLine /> {t("immTry")}
        </PillLink>
        <PillLink to={paths.familyCall(call)} tone="light" className="h-auto min-h-12 py-2">
          <RiParentLine /> {t("immSend")}
        </PillLink>
      </div>
    </section>
  )
}
