import { useState } from "react"

import { useCheckTexts } from "@/hooks/use-check-texts"
import { formatExact } from "@/lib/format-rupees"
import { basketChange } from "@/lib/shop-checks"
import { AmountField } from "@/pages/protect/components/checks/amount-field"
import { CheckResult } from "@/pages/protect/components/checks/check-result"
import { MoneyCheck } from "@/pages/protect/components/checks/money-check"

/** Whether buying one more thing to skip a delivery fee costs more than the fee. */
export function DeliveryCheck() {
  const c = useCheckTexts()
  const [now, setNow] = useState<number | null>(null)
  const [fee, setFee] = useState<number | null>(null)
  const [extra, setExtra] = useState<number | null>(null)
  const [newFee, setNewFee] = useState<number | null>(null)
  const [lost, setLost] = useState<number | null>(null)
  const result =
    now !== null && fee !== null && extra !== null && newFee !== null
      ? basketChange({ now, fee, extra, newFee, lostCoupon: lost ?? 0 })
      : null

  return (
    <MoneyCheck
      name="delivery"
      title="shipTitle"
      text="shipText"
      onExample={() => {
        setNow(460)
        setFee(29)
        setExtra(40)
        setNewFee(0)
        setLost(null)
      }}
    >
      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
        <AmountField label={c("shipNow")} value={now} onChange={setNow} />
        <AmountField label={c("shipFee")} value={fee} onChange={setFee} />
        <AmountField label={c("shipExtra")} value={extra} onChange={setExtra} />
        <AmountField label={c("shipNewFee")} value={newFee} onChange={setNewFee} />
        <AmountField label={c("shipLost")} value={lost} onChange={setLost} />
      </div>
      {result && (
        <CheckResult
          title={
            result.more === 0
              ? c("sameCost")
              : c(result.more > 0 ? "shipMore" : "shipLess", {
                  amount: formatExact(Math.abs(result.more)),
                })
          }
          tone={result.more > 0 ? "ask" : "plain"}
        >
          <p>
            {c("shipSums", {
              before: formatExact(result.before),
              after: formatExact(result.after),
            })}
          </p>
          <p className="text-sm text-muted-foreground">{c("shipNote")}</p>
        </CheckResult>
      )}
    </MoneyCheck>
  )
}
