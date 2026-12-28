import { useState } from "react"

import { useCheckTexts } from "@/hooks/use-check-texts"
import { useLanguage } from "@/hooks/use-language"
import { formatExact } from "@/lib/format-rupees"
import { toPaise, toRupees } from "@/lib/paise"
import { feeCeiling, LABOUR } from "@/lib/repair-demo"
import { AmountField } from "@/pages/protect/components/checks/amount-field"
import { CheckResult } from "@/pages/protect/components/checks/check-result"
import { MoneyCheck } from "@/pages/protect/components/checks/money-check"

/** Works back from what the player wants to keep to the highest new charge that allows it. */
export function FeeCeiling({ fee }: { fee: number | null }) {
  const { t } = useLanguage()
  const c = useCheckTexts()
  const [goal, setGoal] = useState<number | null>(null)
  const most = goal === null ? 0 : feeCeiling(goal)
  const over = fee === null ? 0 : toRupees(toPaise(fee) - toPaise(most))

  return (
    <MoneyCheck name="ceiling" title="ceilTitle" text="ceilText" onExample={() => setGoal(900)}>
      <AmountField label={c("ceilGoal")} value={goal} onChange={setGoal} />
      {goal !== null &&
        (most < 0 ? (
          <CheckResult
            title={c("ceilShort", { removed: formatExact(LABOUR), amount: formatExact(-most) })}
            tone="ask"
          />
        ) : (
          <CheckResult
            title={c("ceilMost", { amount: formatExact(most) })}
            tone={over > 0 ? "ask" : "good"}
          >
            {fee !== null && (
              <p>
                {over === 0
                  ? c("ceilExact")
                  : c(over > 0 ? "ceilOver" : "ceilUnder", { amount: formatExact(Math.abs(over)) })}
              </p>
            )}
            {over > 0 && (
              <p className="border-s-2 border-gain ps-3">
                <span className="block text-sm text-muted-foreground">{t("rightsSay")}</span>“
                {c("ceilSay", { amount: formatExact(most) })}”
              </p>
            )}
          </CheckResult>
        ))}
    </MoneyCheck>
  )
}
