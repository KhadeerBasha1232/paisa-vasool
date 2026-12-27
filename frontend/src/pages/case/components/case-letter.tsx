import { RiFileCopyLine } from "@remixicon/react"

import { PillButton } from "@/components/pill-button"
import { TranslateMessage } from "@/components/translate-message"
import { Textarea } from "@/components/ui/textarea"
import { useCopy } from "@/hooks/use-copy"
import { useLanguage } from "@/hooks/use-language"
import { cases, type ReadyCase } from "@/lib/cases"
import { formatRupees } from "@/lib/format-rupees"
import type { MoneyCase } from "@/types/case"

export interface CaseLetterProps {
  item: ReadyCase
  timeline: NonNullable<MoneyCase["events"]>
  showDay: (day: string) => string
}

/** A complaint made only of what the player told us. It is never sent from here. */
export function CaseLetter({ item, timeline, showDay }: CaseLetterProps) {
  const { t, language } = useLanguage()
  const copy = useCopy()
  const happened = [...timeline]
    .sort((a, b) => a.day.localeCompare(b.day))
    .map(({ day, text }) => `- ${showDay(day)}: ${text}`)
  const lines = [...item.facts.map((fact) => `- ${fact}`), ...happened]
  const written = [
    t("letterStart", { topic: item.topic }),
    ...(lines.length > 0 ? [[t("letterFacts"), ...lines].join("\n")] : []),
    t("letterMoney", { offer: formatRupees(item.offer), target: formatRupees(item.target) }),
    t("letterEnd"),
  ].join("\n\n")
  const letter = item.letter ?? written

  return (
    <section className="flex flex-col gap-3">
      <label htmlFor="case-letter" className="heading text-2xl">
        {t("nextDraft")}
      </label>
      <div className="flex flex-col items-start gap-4 rounded-xl border bg-card p-4 sm:p-5">
        <p className="leading-relaxed text-muted-foreground">{t("nextDraftNote")}</p>
        <Textarea
          id="case-letter"
          value={letter}
          maxLength={1500}
          onChange={(event) => cases.update(item.id, { letter: event.target.value || undefined })}
          className="min-h-64 text-base leading-relaxed"
        />
        <PillButton tone="light" onClick={() => void copy(letter)}>
          <RiFileCopyLine /> {t("copy")}
        </PillButton>
        <TranslateMessage text={letter} source={language} />
      </div>
    </section>
  )
}
