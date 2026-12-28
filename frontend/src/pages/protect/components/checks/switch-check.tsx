import { useState } from "react"

import { useCheckTexts } from "@/hooks/use-check-texts"
import { formatExact } from "@/lib/format-rupees"
import { switching, turns } from "@/lib/plan-checks"
import { cn } from "@/lib/utils"
import { AmountField } from "@/pages/protect/components/checks/amount-field"
import { CheckResult } from "@/pages/protect/components/checks/check-result"
import { CountField } from "@/pages/protect/components/checks/count-field"
import { MoneyCheck } from "@/pages/protect/components/checks/money-check"

const YEAR = 12

/** Month by month, whether a new plan has paid back what it cost to switch. */
export function SwitchCheck() {
  const c = useCheckTexts()
  const [stay, setStay] = useState<number | null>(null)
  const [fee, setFee] = useState<number | null>(null)
  const [price, setPrice] = useState<number | null>(null)
  const [months, setMonths] = useState<number | null>(null)
  const [later, setLater] = useState<number | null>(null)
  const list =
    stay !== null && fee !== null && price !== null && months
      ? switching({ stay, fee, price, months, later }, YEAR)
      : null
  const { from, until } = turns(list ?? [])

  return (
    <MoneyCheck
      name="switch"
      title="switchTitle"
      text="switchText"
      onExample={() => {
        setStay(499)
        setFee(500)
        setPrice(299)
        setMonths(3)
        setLater(599)
      }}
    >
      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
        <AmountField label={c("switchStay")} value={stay} onChange={setStay} />
        <AmountField label={c("switchFee")} value={fee} onChange={setFee} />
        <AmountField label={c("switchPrice")} value={price} onChange={setPrice} />
        <CountField label={c("switchMonths")} value={months} onChange={setMonths} max={60} />
        <AmountField label={c("switchLater")} value={later} onChange={setLater} />
      </div>
      {list && (
        <CheckResult
          title={from === null ? c("switchNever") : c("switchFrom", { month: from })}
          tone={from !== null && until === null ? "good" : "ask"}
        >
          {until !== null && <p className="font-medium">{c("switchUntil", { month: until })}</p>}
          <ol className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
            {list.map((ahead, index) => (
              <li key={index} className="flex justify-between gap-3 border-b py-1.5 text-sm">
                {c("switchMonth", { month: index + 1 })}
                <span
                  className={cn("font-medium tabular-nums", ahead > 0 && "text-gain")}
                >
                  {ahead === 0
                    ? c("switchEven")
                    : c(ahead > 0 ? "switchAhead" : "switchBehind", {
                        amount: formatExact(Math.abs(ahead)),
                      })}
                </span>
              </li>
            ))}
          </ol>
          {list.length < YEAR && <p>{c("switchStop", { month: list.length })}</p>}
          <p className="text-sm text-muted-foreground">{c("switchNote")}</p>
        </CheckResult>
      )}
    </MoneyCheck>
  )
}
