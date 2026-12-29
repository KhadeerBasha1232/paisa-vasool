import { useState } from "react"
import {
  RiArrowRightLine,
  RiCalendarEventLine,
  RiFileCopyLine,
  RiLayoutTop2Line,
  RiWhatsappLine,
} from "@remixicon/react"

import { PillButton } from "@/components/pill-button"
import { PillLink } from "@/components/pill-link"
import { RupeeInput } from "@/components/rupee-input"
import { TranslateMessage } from "@/components/translate-message"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useCopy } from "@/hooks/use-copy"
import { useLanguage } from "@/hooks/use-language"
import { saveReminder } from "@/lib/calendar-file"
import { cases, type ReadyCase } from "@/lib/cases"
import { formatRupees } from "@/lib/format-rupees"
import { pillClass } from "@/lib/pill-class"
import { whatsAppLink } from "@/lib/share"
import { paths } from "@/routes/paths"

/** Everything for the real conversation: a cue card, a message and a reminder. */
export function DoStep({ item }: { item: ReadyCase }) {
  const { t, language } = useLanguage()
  const copy = useCopy()
  const [message, setMessage] = useState(
    () => item.plan?.message || t("messagePlain", { amount: formatRupees(item.target) })
  )
  const title = item.topic || t("caseTitle")

  return (
    <div className="flex animate-rise-in flex-col gap-6">
      <h2 className="heading text-3xl">{t("doTitle")}</h2>

      <section className="flex flex-col gap-4 rounded-xl border bg-card p-5">
        <div className="flex flex-col gap-2">
          <Label htmlFor="case-limit">
            {t("cueLimitText")} · {t(item.target > item.offer ? "cueNotBelow" : "cueNotAbove")}
          </Label>
          <RupeeInput
            id="case-limit"
            value={item.limit}
            onChange={(limit) => cases.update(item.id, { limit })}
          />
        </div>
        <PillLink to={paths.cueCard(item.id)}>
          <RiLayoutTop2Line /> {t("cueCard")}
        </PillLink>
        <p className="text-sm text-muted-foreground">{t("cueCardText")}</p>
      </section>

      <section className="flex flex-col items-start gap-3 rounded-xl border bg-card p-5">
        <Label htmlFor="case-message">{t("yourMessage")}</Label>
        <Textarea
          id="case-message"
          value={message}
          maxLength={1000}
          onChange={(event) => setMessage(event.target.value)}
          className="min-h-32 text-base leading-relaxed"
        />
        <div className="flex flex-wrap gap-3">
          <a
            href={whatsAppLink(message)}
            target="_blank"
            rel="noreferrer"
            className={pillClass("dark")}
          >
            <RiWhatsappLine /> {t("sendWhatsApp")}
          </a>
          <PillButton tone="light" onClick={() => void copy(message)}>
            <RiFileCopyLine /> {t("copy")}
          </PillButton>
        </div>
        <TranslateMessage key={language} text={message} source={language} />
      </section>

      <section className="flex flex-col items-start gap-3 rounded-xl border bg-card p-5">
        <Label htmlFor="remind-date">{t("caseDate")}</Label>
        <Input
          id="remind-date"
          type="date"
          value={item.date ?? ""}
          className="h-11 w-full text-base sm:w-56"
          onChange={(event) => cases.update(item.id, { date: event.target.value || null })}
        />
        <PillButton
          tone="light"
          disabled={!item.date}
          onClick={() => item.date && saveReminder(item.date, title, message)}
        >
          <RiCalendarEventLine /> {t("remindMe")}
        </PillButton>
        <p className="text-sm text-muted-foreground">{t("remindText")}</p>
      </section>

      <PillLink to={paths.case(item.id, "done")} className="min-h-13 text-lg">
        {t("doneTitle")} <RiArrowRightLine />
      </PillLink>
    </div>
  )
}
