import { useState } from "react"

import { useCheckTexts } from "@/hooks/use-check-texts"
import { useLanguage } from "@/hooks/use-language"
import { formatExact } from "@/lib/format-rupees"
import { costOf, openParts, type QuoteCard } from "@/lib/quote-choice"
import { flipPoint } from "@/lib/shop-checks"
import { CheckResult } from "@/pages/protect/components/checks/check-result"
import { SayLine } from "@/pages/protect/components/checks/say-line"
import { YesNoRow, type YesNo } from "@/pages/protect/components/checks/yes-no-row"
import { partNames } from "@/pages/protect/components/quote-form"

export interface FeeFlipProps {
  quotes: QuoteCard[]
  nameOf: (place: number) => string
}

/** The exact charge at which the cheaper of two quotes changes. It is never filled in as a price. */
export function FeeFlip({ quotes, nameOf }: FeeFlipProps) {
  const { t, language } = useLanguage()
  const c = useCheckTexts()
  const [same, setSame] = useState<YesNo | null>(null)
  if (quotes.length !== 2) return null
  const costs = quotes.map(costOf)
  const open = costs.findIndex(({ complete, amount }) => !complete && amount !== null)
  const full = costs.findIndex(({ complete }) => complete)
  const parts = open < 0 ? [] : openParts(quotes[open])
  if (open < 0 || full < 0 || parts.length !== 1) return null

  const point = flipPoint(costs[full].amount!, costs[open].amount!)
  const part = t(partNames[parts[0]])
  const amount = formatExact(point)
  const words = { name: nameOf(open), part, amount }

  return (
    <section className="flex w-full flex-col items-start gap-4 rounded-xl border p-4">
      <h3 className="text-lg font-semibold">{c("flipTitle")}</h3>
      <YesNoRow label={c("flipSame")} value={same} onChange={setSame} />
      {same === "yes" && (
        <CheckResult
          title={c(point > 0 ? "flipBelow" : point === 0 ? "flipZero" : "flipNever", words)}
          tone="ask"
        >
          {point > 0 && (
            <>
              <p>{c("flipTie", { amount })}</p>
              <p>{c("flipAbove", { amount, name: nameOf(full) })}</p>
            </>
          )}
          {parts[0] === "installation" && <SayLine line="install_charge" language={language} />}
        </CheckResult>
      )}
    </section>
  )
}
