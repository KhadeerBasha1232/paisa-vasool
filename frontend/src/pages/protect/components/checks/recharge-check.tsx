import { useState } from "react"

import { useCheckTexts } from "@/hooks/use-check-texts"
import { useLanguage } from "@/hooks/use-language"
import { formatExact } from "@/lib/format-rupees"
import { toPaise, toRupees } from "@/lib/paise"
import { recharges } from "@/lib/plan-checks"
import { dayFromNow } from "@/lib/promises"
import { showDay } from "@/lib/show-day"
import { AmountField } from "@/pages/protect/components/checks/amount-field"
import { CheckResult } from "@/pages/protect/components/checks/check-result"
import { CountField } from "@/pages/protect/components/checks/count-field"
import { MoneyCheck } from "@/pages/protect/components/checks/money-check"
import { YesNoRow, type YesNo } from "@/pages/protect/components/checks/yes-no-row"

interface Plan {
  price: number | null
  valid: number | null
}

/** Two recharges over the same days. Nobody can buy half a recharge, so only whole ones count. */
export function RechargeCheck() {
  const { language } = useLanguage()
  const c = useCheckTexts()
  const [days, setDays] = useState<number | null>(null)
  const [left, setLeft] = useState<number | null>(null)
  const [plans, setPlans] = useState<Plan[]>([
    { price: null, valid: null },
    { price: null, valid: null },
  ])
  const [same, setSame] = useState<YesNo | null>(null)
  const set = (place: number, change: Partial<Plan>) =>
    setPlans(plans.map((plan, index) => (index === place ? { ...plan, ...change } : plan)))
  const sums = plans.map(({ price, valid }) =>
    price !== null && valid && days ? recharges(price, valid, days, left ?? 0) : null
  )
  const [first, second] = sums
  const gap = first && second ? toRupees(toPaise(first.total) - toPaise(second.total)) : 0
  const nameOf = (place: number) => c("planName", { number: place + 1 })

  return (
    <MoneyCheck
      name="recharge"
      title="planTitle"
      text="planText"
      onExample={() => {
        setDays(364)
        setLeft(0)
        setPlans([
          { price: 299, valid: 28 },
          { price: 849, valid: 84 },
        ])
        setSame("yes")
      }}
    >
      <div className="grid w-full grid-cols-2 gap-4">
        <CountField label={c("planDays")} value={days} onChange={setDays} max={1100} />
        <CountField label={c("planLeft")} value={left} onChange={setLeft} max={1100} />
      </div>
      {plans.map((plan, place) => (
        <fieldset key={place} className="grid w-full grid-cols-2 gap-4 rounded-xl border p-4">
          <legend className="px-1 font-semibold">{nameOf(place)}</legend>
          <AmountField
            label={c("planPrice")}
            value={plan.price}
            onChange={(price) => set(place, { price })}
          />
          <CountField
            label={c("planValid")}
            value={plan.valid}
            max={1100}
            onChange={(valid) => set(place, { valid })}
          />
        </fieldset>
      ))}
      <YesNoRow label={c("planSame")} value={same} onChange={setSame} />
      {first && second && same !== null && (
        <CheckResult
          title={
            same !== "yes"
              ? c("planDiffer")
              : gap === 0
                ? c("sameCost")
                : c("planWins", {
                    name: nameOf(gap < 0 ? 0 : 1),
                    amount: formatExact(Math.abs(gap)),
                  })
          }
          tone={same === "yes" ? "good" : "ask"}
        >
          {[first, second].map(({ count, total, spare }, place) => (
            <p key={place}>
              {c("planSum", {
                name: nameOf(place),
                count,
                total: formatExact(total),
                // The last day that is still covered
                date: showDay(dayFromNow(Math.max(left ?? 0, days ?? 0) + spare - 1), language),
              })}{" "}
              {spare > 0 && c("planSpare", { count: spare })}
            </p>
          ))}
        </CheckResult>
      )}
    </MoneyCheck>
  )
}
