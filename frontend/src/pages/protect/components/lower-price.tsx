import { useState, type FormEvent } from "react"
import { RiPriceTag3Line } from "@remixicon/react"
import { toast } from "sonner"

import { ExactInput } from "@/components/exact-input"
import { PillButton } from "@/components/pill-button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useLanguage } from "@/hooks/use-language"
import { formatExact } from "@/lib/format-rupees"
import { monthlyCosts, type MonthlyCost } from "@/lib/monthly-costs"
import { monthToCheck, progressOf } from "@/lib/price-change"
import { dayFromNow } from "@/lib/promises"

const field = "flex flex-col justify-end gap-2"

function PriceForm({ cost, onDone }: { cost: MonthlyCost; onDone: () => void }) {
  const { t } = useLanguage()
  const [price, setPrice] = useState<number | null>(null)
  const [months, setMonths] = useState("3")
  const [later, setLater] = useState<number | null>(null)
  const [fee, setFee] = useState<number | null>(null)
  const id = `price-${cost.id}`
  const isLower = price !== null && price < cost.amount && Number(months) >= 1

  const save = (event: FormEvent) => {
    event.preventDefault()
    if (!isLower) return
    monthlyCosts.setChange(cost.id, {
      price,
      months: Number(months),
      later,
      fee: fee ?? 0,
      start: dayFromNow().slice(0, 7),
      paid: {},
    })
    onDone()
  }

  return (
    <form onSubmit={save} className="flex flex-col items-start gap-4 border-t pt-3">
      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
        <div className={field}>
          <Label htmlFor={`${id}-new`}>{t("chgPrice")}</Label>
          <ExactInput id={`${id}-new`} value={price} onChange={setPrice} />
        </div>
        <div className={field}>
          <Label htmlFor={`${id}-months`}>{t("trapAskMonths")}</Label>
          <Input
            id={`${id}-months`}
            inputMode="numeric"
            autoComplete="off"
            value={months}
            onChange={(event) => setMonths(event.target.value.replace(/\D/g, "").slice(0, 2))}
            className="h-11 text-base tabular-nums"
          />
        </div>
        <div className={field}>
          <Label htmlFor={`${id}-later`} className="leading-snug">
            {t("chgLater")}
          </Label>
          <ExactInput id={`${id}-later`} value={later} onChange={setLater} />
        </div>
        <div className={field}>
          <Label htmlFor={`${id}-fee`}>{t("emiFee")}</Label>
          <ExactInput id={`${id}-fee`} value={fee} onChange={setFee} />
        </div>
      </div>
      <PillButton type="submit" className="min-h-11 text-sm" disabled={!isLower}>
        {t("chgSave")}
      </PillButton>
    </form>
  )
}

/** A lower price the player got. Each month counts once they have checked the real payment. */
export function LowerPrice({ cost }: { cost: MonthlyCost }) {
  const { t, language } = useLanguage()
  const [open, setOpen] = useState(false)
  const [paid, setPaid] = useState<number | null>(null)
  const { change } = cost

  if (!change) {
    if (open) return <PriceForm cost={cost} onDone={() => setOpen(false)} />
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-fit items-center gap-1.5 rounded-sm text-sm font-medium underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <RiPriceTag3Line className="size-4.5 text-saffron" /> {t("chgAdd")}
      </button>
    )
  }

  const { confirmed, expected } = progressOf(cost.amount, change)
  const month = monthToCheck(change)
  const nameOf = (value: string) =>
    new Date(`${value}-01T00:00`).toLocaleDateString(language.replace("od-", "or-"), {
      month: "long",
      year: "numeric",
    })
  const id = `paid-${cost.id}`

  return (
    <div className="flex flex-col gap-3 border-t pt-3">
      <p>
        <strong className="font-semibold text-gain">
          {t("chgSoFar", { amount: formatExact(confirmed) })}
        </strong>
        <span className="block text-sm text-muted-foreground">
          {expected === null
            ? t("chgNoYear")
            : expected > 0 && t("chgMore", { amount: formatExact(expected) })}
        </span>
      </p>
      {month && (
        <form
          onSubmit={(event) => {
            event.preventDefault()
            if (paid === null) return
            if (!monthlyCosts.confirm(cost.id, month, paid)) toast.warning(t("storageFailed"))
            setPaid(null)
          }}
          className="flex flex-wrap items-end gap-3"
        >
          <div className="flex min-w-0 flex-1 basis-48 flex-col gap-2">
            <Label htmlFor={id} className="leading-snug">
              {t("chgPaid", { month: nameOf(month) })}
            </Label>
            <ExactInput id={id} value={paid} onChange={setPaid} />
          </div>
          <PillButton type="submit" className="min-h-11 text-sm" disabled={paid === null}>
            {t("chgCheck")}
          </PillButton>
        </form>
      )}
      <button
        type="button"
        onClick={() => monthlyCosts.removeChange(cost.id)}
        className="w-fit rounded-sm text-sm underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {t("remove")}
      </button>
    </div>
  )
}
