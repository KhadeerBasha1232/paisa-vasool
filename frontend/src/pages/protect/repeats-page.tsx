import { useState } from "react"
import { RiAddLine, RiCheckLine, RiSearchLine } from "@remixicon/react"

import { PillButton } from "@/components/pill-button"
import { PillLink } from "@/components/pill-link"
import { ToolCard } from "@/components/tool-card"
import { ToolPage } from "@/components/tool-page"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useCheckTexts } from "@/hooks/use-check-texts"
import { useLanguage } from "@/hooks/use-language"
import { formatExact, formatRupees } from "@/lib/format-rupees"
import { monthlyCosts, useMonthlyCosts } from "@/lib/monthly-costs"
import { toPaise, toRupees } from "@/lib/paise"
import { findRepeats, sampleMessages, type RepeatCharge } from "@/lib/repeat-charges"
import { CheckResult } from "@/pages/protect/components/checks/check-result"
import { paths } from "@/routes/paths"

/** Finds forgotten subscriptions in bank messages. The messages never leave the device. */
export default function RepeatsPage() {
  const { t, language } = useLanguage()
  const c = useCheckTexts()
  const costs = useMonthlyCosts()
  const [text, setText] = useState("")
  const [found, setFound] = useState<RepeatCharge[] | null>(null)
  const isSample = text === sampleMessages
  const monthName = (month: string) =>
    new Date(`${month}-01T00:00`).toLocaleDateString(language.replace("od-", "or-"), {
      month: "long",
      year: "numeric",
    })
  const total = found?.reduce((sum, { amount }) => sum + amount, 0) ?? 0

  return (
    <ToolPage>
      <ToolCard
        character="hr"
        mood="warm"
        title={t("repTitle")}
        text={t("repText")}
        privacy={t("repPrivacy")}
      >
        <form
          className="flex w-full flex-col gap-3"
          onSubmit={(event) => {
            event.preventDefault()
            setFound(findRepeats(text))
          }}
        >
          <Label htmlFor="bank-messages">{t("repPaste")}</Label>
          <Textarea
            id="bank-messages"
            value={text}
            maxLength={40_000}
            className="max-h-72 min-h-32 text-base leading-relaxed"
            onChange={(event) => {
              setText(event.target.value)
              setFound(null)
            }}
          />
          <div className="flex flex-wrap gap-3">
            <PillButton type="submit" disabled={!text.trim()}>
              <RiSearchLine /> {t("repFind")}
            </PillButton>
            {!text && (
              <PillButton type="button" tone="light" onClick={() => setText(sampleMessages)}>
                {t("tryExample")}
              </PillButton>
            )}
          </div>
        </form>
      </ToolCard>

      {found && (
        <section role="status" className="flex animate-rise-in flex-col gap-4">
          {found.length === 0 ? (
            <p className="leading-relaxed">{t("repNone")}</p>
          ) : (
            <>
              <div className="rounded-xl bg-primary p-6 text-primary-foreground">
                <p className="opacity-80">{t("repYear")}</p>
                <p className="heading text-5xl tabular-nums">{formatRupees(total * 12)}</p>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">{t("repNote")}</p>
              <ul className="flex flex-col gap-3">
                {found.map(({ name, amount, months, automatic, rise }) => {
                  const added = costs.some((cost) => cost.name.toLowerCase() === name.toLowerCase())
                  return (
                    <li
                      key={name}
                      className="flex flex-wrap items-center gap-3 rounded-xl border bg-card p-4"
                    >
                      <div className="min-w-40 flex-1">
                        <p className="text-lg font-semibold break-words">{name}</p>
                        <p className="text-muted-foreground">
                          {formatExact(amount)} ·{" "}
                          {t(automatic ? "repAuto" : "repSeen", { count: months })}
                        </p>
                      </div>
                      {!isSample && (
                        <PillButton
                          tone="light"
                          className="min-h-10 text-sm"
                          disabled={added}
                          onClick={() => monthlyCosts.add(name, amount)}
                        >
                          {added ? <RiCheckLine /> : <RiAddLine />} {t("repAdd")}
                        </PillButton>
                      )}
                      {rise && (
                        <CheckResult title={c("riseTitle")} tone="ask">
                          <p>
                            {c("riseText", {
                              from: formatExact(rise.from),
                              to: formatExact(rise.to),
                              month: monthName(rise.months[2]),
                            })}{" "}
                            {c("riseYear", {
                              amount: formatExact(
                                toRupees((toPaise(rise.to) - toPaise(rise.from)) * 12)
                              ),
                            })}
                          </p>
                        </CheckResult>
                      )}
                    </li>
                  )
                })}
              </ul>
              <div className="flex flex-wrap gap-3">
                <PillLink to={paths.savings}>{t("savingsTitle")}</PillLink>
                <PillLink to={paths.escape} tone="light">
                  {t("escTitle")}
                </PillLink>
              </div>
            </>
          )}
        </section>
      )}
    </ToolPage>
  )
}
