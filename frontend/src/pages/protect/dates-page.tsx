import { useState, type FormEvent } from "react"
import { RiAddLine, RiCalendarEventLine, RiCloseLine } from "@remixicon/react"

import { ChoiceRow } from "@/components/choice-row"
import { PillButton } from "@/components/pill-button"
import { ToolCard } from "@/components/tool-card"
import { ToolPage } from "@/components/tool-page"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useLanguage, type TextKey } from "@/hooks/use-language"
import { saveReminder } from "@/lib/calendar-file"
import { dateKinds, keyDates, reminderDay, useKeyDates, type DateKind } from "@/lib/key-dates"
import { dayFromNow, daysLate } from "@/lib/promises"
import { showDay } from "@/lib/show-day"
import { cn } from "@/lib/utils"
import { ReturnCheck } from "@/pages/protect/components/checks/return-check"

const names: Record<DateKind, TextKey> = {
  return: "datesReturn",
  trial: "datesTrial",
  warranty: "datesWarranty",
}

/** Return windows, free trials and warranties, with the next one to end on top. */
export default function DatesPage() {
  const { t, language } = useLanguage()
  const dates = useKeyDates()
  const [name, setName] = useState("")
  const [kind, setKind] = useState<DateKind>("return")
  const [day, setDay] = useState(() => dayFromNow(7))
  const today = dayFromNow()
  // What has already ended goes last
  const shown = [...dates].sort((a, b) => Number(a.day < today) - Number(b.day < today))

  const add = (event: FormEvent) => {
    event.preventDefault()
    if (!name.trim() || !day) return
    keyDates.add({ name: name.trim(), kind, day })
    setName("")
  }
  const left = (end: string) => {
    const days = -daysLate(end)
    if (days < 0) return t("datesOver")
    return days === 0 ? t("datesToday") : t("datesLeft", { count: days })
  }

  return (
    <ToolPage>
      <ToolCard character="relative" mood="warm" title={t("datesTitle")} text={t("datesText")}>
        <form onSubmit={add} className="flex w-full flex-col gap-4">
          <ChoiceRow
            label={t("datesKind")}
            options={dateKinds.map((value) => ({ value, text: t(names[value]) }))}
            value={kind}
            onChange={setKind}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="date-name">{t("savingsWhat")}</Label>
              <Input
                id="date-name"
                value={name}
                maxLength={40}
                autoComplete="off"
                className="h-11 text-base"
                onChange={(event) => setName(event.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="date-day">{t("datesDay")}</Label>
              <Input
                id="date-day"
                type="date"
                value={day}
                className="h-11 text-base"
                onChange={(event) => setDay(event.target.value)}
              />
            </div>
          </div>
          <PillButton type="submit" disabled={!name.trim() || !day}>
            <RiAddLine /> {t("add")}
          </PillButton>
        </form>
      </ToolCard>
      {shown.length > 0 && (
        <ul className="flex flex-col gap-3">
          {shown.map((date) => {
            const over = date.day < today
            return (
              <li
                key={date.id}
                className={cn(
                  "flex flex-wrap items-center gap-3 rounded-xl border bg-card p-4",
                  over && "opacity-60"
                )}
              >
                <div className="min-w-40 flex-1">
                  <p className="text-sm text-muted-foreground">{t(names[date.kind])}</p>
                  <p className="text-lg leading-snug font-semibold break-words">{date.name}</p>
                  <p>
                    {showDay(date.day, language)} ·{" "}
                    <span className={cn(!over && "font-medium text-[#b84a00]")}>
                      {left(date.day)}
                    </span>
                  </p>
                </div>
                {!over && (
                  <PillButton
                    tone="light"
                    className="min-h-10 text-sm"
                    onClick={() =>
                      saveReminder(
                        reminderDay(date, today),
                        `${date.name}: ${t(names[date.kind])}`,
                        showDay(date.day, language)
                      )
                    }
                  >
                    <RiCalendarEventLine /> {t("remindMe")}
                  </PillButton>
                )}
                <button
                  type="button"
                  aria-label={`${t("remove")} ${date.name}`}
                  onClick={() => keyDates.remove(date.id)}
                  className="grid size-9 shrink-0 place-items-center rounded-full outline-none hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <RiCloseLine className="size-5" />
                </button>
              </li>
            )
          })}
        </ul>
      )}
      <ReturnCheck />
    </ToolPage>
  )
}
