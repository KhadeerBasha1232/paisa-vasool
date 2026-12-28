import { useState } from "react"

import { useCheckTexts } from "@/hooks/use-check-texts"
import { useLanguage } from "@/hooks/use-language"
import { coverChange, type Cover } from "@/lib/account-checks"
import { formatExact } from "@/lib/format-rupees"
import { toPaise, toRupees } from "@/lib/paise"
import { AmountField } from "@/pages/protect/components/checks/amount-field"
import { CheckResult } from "@/pages/protect/components/checks/check-result"
import { CountField } from "@/pages/protect/components/checks/count-field"
import { MoneyCheck } from "@/pages/protect/components/checks/money-check"
import { SayLine } from "@/pages/protect/components/checks/say-line"
import { YesNoRow } from "@/pages/protect/components/checks/yes-no-row"

export interface CoverCheckProps {
  cover: Cover
  onChange: (cover: Cover) => void
  /** The totals of the two bills on the page, once both are checked */
  prices: [number, number] | null
}

/** A cheaper repair that comes with a shorter warranty isn't the same repair. */
export function CoverCheck({ cover, onChange, prices }: CoverCheckProps) {
  const { language } = useLanguage()
  const c = useCheckTexts()
  const [typed, setTyped] = useState<[number | null, number | null]>([null, null])
  const [before, after] = prices ?? typed
  const lower =
    before !== null && after !== null ? toRupees(toPaise(before) - toPaise(after)) : 0
  const { state, less } = coverChange(cover)
  const isStarted = cover.before !== null || cover.after !== null || cover.same !== null
  const price = lower > 0 ? `${c("coverLower", { amount: formatExact(lower) })} · ` : ""

  return (
    <MoneyCheck
      name="warranty"
      title="coverTitle"
      text="coverText"
      onExample={
        prices
          ? undefined
          : () => {
              setTyped([4500, 4000])
              onChange({ before: 12, after: 3, same: "yes" })
            }
      }
    >
      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
        {!prices && (
          <>
            <AmountField
              label={c("coverPriceBefore")}
              value={before}
              onChange={(value) => setTyped([value, after])}
            />
            <AmountField
              label={c("coverPriceAfter")}
              value={after}
              onChange={(value) => setTyped([before, value])}
            />
          </>
        )}
        <CountField
          label={c("coverBefore")}
          value={cover.before}
          max={600}
          onChange={(value) => onChange({ ...cover, before: value })}
        />
        <CountField
          label={c("coverAfter")}
          value={cover.after}
          max={600}
          onChange={(value) => onChange({ ...cover, after: value })}
        />
      </div>
      <YesNoRow
        label={c("coverSame")}
        value={cover.same}
        onChange={(same) => onChange({ ...cover, same: same === cover.same ? null : same })}
      />
      {isStarted && (
        <CheckResult
          title={
            state === "less"
              ? price + c("coverLess", { months: less })
              : state === "more"
                ? price + c("coverMore", { months: -less })
                : state === "same"
                  ? price + c("coverEqual")
                  : c(state === "different" ? "coverDifferent" : "coverUnknown")
          }
          tone={state === "same" || state === "more" ? "good" : "ask"}
        >
          {state !== "same" && state !== "more" && (
            <>
              <SayLine line="same_warranty" language={language} />
              {prices && <p className="text-sm">{c("coverHold")}</p>}
            </>
          )}
        </CheckResult>
      )}
    </MoneyCheck>
  )
}
