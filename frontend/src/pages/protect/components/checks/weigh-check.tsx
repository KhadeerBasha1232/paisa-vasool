import { useState } from "react"

import { LanguageField } from "@/components/language-field"
import { useCheckTexts } from "@/hooks/use-check-texts"
import { useLanguage } from "@/hooks/use-language"
import { formatExact } from "@/lib/format-rupees"
import { useOtherLanguage } from "@/lib/other-language"
import { weighed } from "@/lib/shop-checks"
import { AmountField } from "@/pages/protect/components/checks/amount-field"
import { CheckResult } from "@/pages/protect/components/checks/check-result"
import { CountField } from "@/pages/protect/components/checks/count-field"
import { MoneyCheck } from "@/pages/protect/components/checks/money-check"
import { SayLine } from "@/pages/protect/components/checks/say-line"
import { YesNoRow, type YesNo } from "@/pages/protect/components/checks/yes-no-row"

/** Loose goods by weight, without paying for the box they sit in. */
export function WeighCheck() {
  const { t, language } = useLanguage()
  const c = useCheckTexts()
  const [theirs, setTheirs] = useOtherLanguage(language)
  const [rate, setRate] = useState<number | null>(null)
  const [scale, setScale] = useState<number | null>(null)
  const [box, setBox] = useState<number | null>(null)
  const [zero, setZero] = useState<YesNo | null>(null)
  const isFilled = rate !== null && scale !== null && zero !== null
  // A scale set to zero needs no weight for the box
  const isReady = isFilled && (zero === "yes" || (zero === "no" && box !== null))
  const result = isReady ? weighed(rate, scale, box ?? 0, zero === "yes") : null

  return (
    <MoneyCheck
      name="weigh"
      title="weighTitle"
      text="weighText"
      onExample={() => {
        setRate(180)
        setScale(1100)
        setBox(100)
        setZero("no")
      }}
    >
      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-3">
        <AmountField label={c("weighRate")} value={rate} onChange={setRate} />
        <CountField label={c("weighScale")} value={scale} onChange={setScale} />
        <CountField label={c("weighBox")} value={box} onChange={setBox} />
      </div>
      <YesNoRow label={c("weighZero")} value={zero} onChange={setZero} />
      {isFilled && zero === "unsure" && (
        <CheckResult title={c("weighAsk")} tone="ask">
          <p>{c("weighZero")}</p>
        </CheckResult>
      )}
      {isReady && !result && <CheckResult title={c("weighBad")} tone="ask" />}
      {result && (
        <CheckResult
          title={c("weighPay", { amount: formatExact(result.pay), grams: result.grams })}
          tone="good"
        >
          {result.withContainer > result.pay && (
            <p>{c("weighOver", { amount: formatExact(result.withContainer) })}</p>
          )}
        </CheckResult>
      )}
      <LanguageField
        label={t("familyLanguage")}
        value={theirs}
        except={language}
        onChange={setTheirs}
      />
      <SayLine line="reweigh" language={theirs} />
    </MoneyCheck>
  )
}
