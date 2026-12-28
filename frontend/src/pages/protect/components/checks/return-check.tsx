import { useState } from "react"

import { ChoiceRow } from "@/components/choice-row"
import { useCheckTexts } from "@/hooks/use-check-texts"
import { useLanguage } from "@/hooks/use-language"
import { formatExact } from "@/lib/format-rupees"
import { partRefund } from "@/lib/shop-checks"
import { AmountField } from "@/pages/protect/components/checks/amount-field"
import { CheckResult } from "@/pages/protect/components/checks/check-result"
import { MoneyCheck } from "@/pages/protect/components/checks/money-check"
import { YesNoRow, type YesNo } from "@/pages/protect/components/checks/yes-no-row"

/** What one returned thing really brings back, once the coupon and the fee are counted. */
export function ReturnCheck() {
  const { t } = useLanguage()
  const c = useCheckTexts()
  const [paid, setPaid] = useState<number | null>(null)
  const [item, setItem] = useState<number | null>(null)
  const [coupon, setCoupon] = useState<number | null>(null)
  const [loses, setLoses] = useState<YesNo | null>(null)
  const [fee, setFee] = useState<number | null>(null)
  const [way, setWay] = useState<"money" | "credit" | null>(null)
  const isReady =
    paid !== null && item !== null && fee !== null && way !== null && (!coupon || loses !== null)
  const refund = (losesCoupon: boolean) =>
    partRefund({ paid: paid ?? 0, item: item ?? 0, coupon: coupon ?? 0, losesCoupon, fee: fee ?? 0 })
  const low = refund(true)
  const high = refund(false)
  const isOpen = Boolean(coupon) && loses === "unsure"
  const result = coupon && loses === "yes" ? low : high

  const title = () => {
    if (!low || !high || !result) return c("refundBad")
    if (isOpen) {
      return c("refundBetween", { low: formatExact(low.back), high: formatExact(high.back) })
    }
    if (result.back === 0) return c("refundNothing")
    return c(way === "credit" ? "refundAsCredit" : "refundBack", {
      amount: formatExact(result.back),
    })
  }

  return (
    <MoneyCheck
      name="return"
      title="refundTitle"
      text="refundText"
      onExample={() => {
        setPaid(1000)
        setItem(400)
        setCoupon(200)
        setLoses("yes")
        setFee(50)
        setWay("money")
      }}
    >
      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
        <AmountField label={c("refundPaid")} value={paid} onChange={setPaid} />
        <AmountField label={c("refundItem")} value={item} onChange={setItem} />
        <AmountField label={t("saleCoupon")} value={coupon} onChange={setCoupon} />
        <AmountField label={c("refundFee")} value={fee} onChange={setFee} />
      </div>
      {coupon ? <YesNoRow label={c("refundLoses")} value={loses} onChange={setLoses} /> : null}
      <ChoiceRow
        label={c("refundWay")}
        options={[
          { value: "money", text: c("refundMoney") },
          { value: "credit", text: c("refundCredit") },
        ]}
        value={way}
        onChange={setWay}
      />
      {isReady && (
        <CheckResult title={title()} tone={isOpen || !result?.back ? "ask" : "plain"}>
          {result && !isOpen && (
            <p>{c("refundKept", { amount: formatExact(result.kept) })}</p>
          )}
        </CheckResult>
      )}
    </MoneyCheck>
  )
}
