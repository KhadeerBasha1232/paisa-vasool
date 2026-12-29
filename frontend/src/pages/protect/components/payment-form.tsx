import { useState } from "react"
import { RiCheckLine } from "@remixicon/react"
import { toast } from "sonner"

import { ExactInput } from "@/components/exact-input"
import { PillButton } from "@/components/pill-button"
import { Label } from "@/components/ui/label"
import { useLanguage } from "@/hooks/use-language"
import { audioPlayer } from "@/lib/audio-player"
import { formatExact } from "@/lib/format-rupees"
import { toPaise, toRupees } from "@/lib/paise"
import { balanceOf, dayFromNow, promises, type MoneyPromise } from "@/lib/promises"

export interface PaymentFormProps {
  promise: MoneyPromise
  onDone: () => void
}

/** Records what was really paid. Anything that looks odd is asked about first. */
export function PaymentForm({ promise, onDone }: PaymentFormProps) {
  const { t } = useLanguage()
  const { left } = balanceOf(promise)
  const [amount, setAmount] = useState<number | null>(promise.next ?? left)
  const [doubt, setDoubt] = useState<string | null>(null)
  const id = `payment-${promise.id}`

  function save(paid: number) {
    audioPlayer.unlock()
    if (promise.direction !== "out") audioPlayer.coins()
    if (!promises.pay(promise.id, paid)) toast.warning(t("storageFailed"))
    onDone()
  }

  function check() {
    if (!amount) return
    const over = toRupees(toPaise(amount) - toPaise(left))
    const isRepeat = promise.payments?.some(
      (payment) => payment.amount === amount && payment.day === dayFromNow()
    )
    if (over > 0) setDoubt(t("proOver", { amount: formatExact(over) }))
    else if (isRepeat) setDoubt(t("proTwice", { amount: formatExact(amount) }))
    else save(amount)
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        check()
      }}
      className="flex flex-col gap-3 border-t pt-3"
    >
      <Label htmlFor={id}>{t("proPayAmount")}</Label>
      <div className="flex flex-wrap gap-3">
        <ExactInput
          id={id}
          value={amount}
          onChange={(value) => {
            setAmount(value)
            setDoubt(null)
          }}
          className="min-w-0 flex-1 basis-40"
        />
        {!doubt && (
          <PillButton type="submit" className="min-h-11 text-sm" disabled={!amount}>
            <RiCheckLine /> {t("proAddPay")}
          </PillButton>
        )}
      </div>
      {doubt && amount && (
        <div role="alertdialog" className="rounded-xl border border-saffron/40 bg-[#fff6ec] p-4">
          <p className="leading-relaxed">{doubt}</p>
          <div className="mt-3 flex flex-wrap gap-3">
            <PillButton
              type="button"
              className="h-auto min-h-11 py-2 text-sm"
              onClick={() => save(amount)}
            >
              {t("proYesAdd")}
            </PillButton>
            <PillButton
              type="button"
              tone="light"
              className="h-auto min-h-11 py-2 text-sm"
              onClick={() => setDoubt(null)}
            >
              {t("cancel")}
            </PillButton>
          </div>
        </div>
      )}
    </form>
  )
}
