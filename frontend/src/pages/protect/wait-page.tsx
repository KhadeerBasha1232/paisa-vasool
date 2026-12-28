import { useState, type FormEvent } from "react"
import { RiCalendarEventLine, RiCloseLine, RiHourglassLine } from "@remixicon/react"

import { ChoiceRow } from "@/components/choice-row"
import { PillButton } from "@/components/pill-button"
import { RupeeInput } from "@/components/rupee-input"
import { ToolCard } from "@/components/tool-card"
import { ToolPage } from "@/components/tool-page"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useLanguage } from "@/hooks/use-language"
import { saveReminder } from "@/lib/calendar-file"
import { formatRupees } from "@/lib/format-rupees"
import { dayFromNow } from "@/lib/promises"
import { showDay } from "@/lib/show-day"
import { useWaitList, waitList } from "@/lib/wait-list"

const waits = ["1", "7", "30"] as const

/** Things to buy later, if they still seem worth it. Money not spent is never put in the jar. */
export default function WaitPage() {
  const { t, language } = useLanguage()
  const items = useWaitList()
  const [name, setName] = useState("")
  const [price, setPrice] = useState<number | null>(null)
  const [pay, setPay] = useState<number | null>(null)
  const [days, setDays] = useState<(typeof waits)[number]>("7")
  const kept = items.reduce((sum, item) => sum + (item.decision === "skipped" ? item.price : 0), 0)
  const today = dayFromNow()

  const add = (event: FormEvent) => {
    event.preventDefault()
    if (!name.trim() || !price) return
    waitList.add(name.trim(), price, Number(days), pay)
    setName("")
    setPrice(null)
  }

  return (
    <ToolPage>
      <ToolCard character="friend" mood="warm" title={t("waitTitle")} text={t("waitText")}>
        <form onSubmit={add} className="flex w-full flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2 sm:col-span-2">
              <Label htmlFor="wait-name">{t("waitWhat")}</Label>
              <Input
                id="wait-name"
                value={name}
                maxLength={40}
                autoComplete="off"
                placeholder={t("waitExample")}
                className="h-11 text-base"
                onChange={(event) => setName(event.target.value)}
              />
            </div>
            <div className="flex flex-col justify-end gap-2">
              <Label htmlFor="wait-price">{t("dealPrice")}</Label>
              <RupeeInput id="wait-price" value={price} onChange={setPrice} />
            </div>
            <div className="flex flex-col justify-end gap-2">
              <Label htmlFor="wait-pay" className="leading-snug">
                {t("waitPay")}
              </Label>
              <RupeeInput id="wait-pay" value={pay} onChange={setPay} />
            </div>
          </div>
          <ChoiceRow
            label={t("waitHow")}
            options={waits.map((value) => ({
              value,
              text: t(value === "1" ? "waitDay" : "waitDays", { count: value }),
            }))}
            value={days}
            onChange={setDays}
          />
          <PillButton type="submit" disabled={!name.trim() || !price}>
            <RiHourglassLine /> {t("waitAdd")}
          </PillButton>
        </form>
      </ToolCard>

      {kept > 0 && (
        <section className="rounded-xl bg-primary p-6 text-primary-foreground">
          <p className="opacity-80">{t("waitKept")}</p>
          <p className="heading text-5xl tabular-nums">{formatRupees(kept)}</p>
          <p className="mt-2 text-sm leading-relaxed opacity-80">{t("waitNote")}</p>
        </section>
      )}

      {items.length > 0 && (
        <ul className="flex flex-col gap-3">
          {items.map((item) => (
            <li key={item.id} className="flex flex-col gap-3 rounded-xl border bg-card p-4">
              <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-lg leading-snug font-semibold break-words">{item.name}</p>
                  <p className="tabular-nums">{formatRupees(item.price)}</p>
                  {item.hours !== null && (
                    <p className="text-muted-foreground">{t("waitHours", { count: item.hours })}</p>
                  )}
                </div>
                <button
                  type="button"
                  aria-label={`${t("remove")} ${item.name}`}
                  onClick={() => waitList.remove(item.id)}
                  className="grid size-9 shrink-0 place-items-center rounded-full outline-none hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <RiCloseLine className="size-5" />
                </button>
              </div>
              {item.decision ? (
                <p className="font-medium">
                  {t(item.decision === "skipped" ? "waitSkipped" : "waitBought")}
                </p>
              ) : (
                <>
                  <p className="text-sm text-muted-foreground">
                    {item.decideOn > today
                      ? t("waitUntil", { date: showDay(item.decideOn, language) })
                      : t("waitNow")}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <PillButton
                      className="h-10 text-sm"
                      onClick={() => waitList.decide(item.id, "skipped")}
                    >
                      {t("waitSkip")}
                    </PillButton>
                    {item.decideOn > today ? (
                      <PillButton
                        tone="light"
                        className="h-10 text-sm"
                        onClick={() =>
                          saveReminder(item.decideOn, item.name, t("waitNow"))
                        }
                      >
                        <RiCalendarEventLine /> {t("remindMe")}
                      </PillButton>
                    ) : (
                      <PillButton
                        tone="light"
                        className="h-10 text-sm"
                        onClick={() => waitList.decide(item.id, "bought")}
                      >
                        {t("waitBuy")}
                      </PillButton>
                    )}
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </ToolPage>
  )
}
