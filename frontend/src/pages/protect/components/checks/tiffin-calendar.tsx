import { useId, useState } from "react"
import { RiFileCopyLine } from "@remixicon/react"

import { ChoiceRow } from "@/components/choice-row"
import { PillButton } from "@/components/pill-button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useCheckTexts, type CheckKey } from "@/hooks/use-check-texts"
import { useCopy } from "@/hooks/use-copy"
import { useLanguage } from "@/hooks/use-language"
import { formatExact } from "@/lib/format-rupees"
import { missedDeliveries, type DeliveryDay } from "@/lib/plan-checks"
import { dayFromNow } from "@/lib/promises"
import { showDay } from "@/lib/show-day"
import { cn } from "@/lib/utils"
import { AmountField } from "@/pages/protect/components/checks/amount-field"
import { CheckResult } from "@/pages/protect/components/checks/check-result"
import { MoneyCheck } from "@/pages/protect/components/checks/money-check"
import { YesNoRow, type YesNo } from "@/pages/protect/components/checks/yes-no-row"

const order: DeliveryDay[] = ["delivered", "missed", "credited", "unknown"]
const looks: Record<DeliveryDay, string> = {
  delivered: "bg-card",
  missed: "border-saffron bg-[#fff1e0] font-semibold text-[#b84a00]",
  credited: "border-gain/50 bg-gain/10 font-semibold text-gain",
  unknown: "border-dashed bg-secondary",
}

/** The last month whose days are all over */
function lastMonth() {
  const [year, month] = dayFromNow().split("-").map(Number)
  const day = new Date(year, month - 2, 1)
  return `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}`
}

/** Which deliveries never came. Money is asked for only where missed days are taken off. */
export function TiffinCalendar() {
  const { t, language } = useLanguage()
  const c = useCheckTexts()
  const copy = useCopy()
  const id = useId()
  const [month, setMonth] = useState(lastMonth)
  const [price, setPrice] = useState<number | null>(null)
  const [way, setWay] = useState<"each" | "flat" | null>(null)
  const [rule, setRule] = useState<YesNo | null>(null)
  const [marks, setMarks] = useState<Record<number, DeliveryDay>>({})
  const [year, number] = month.split("-").map(Number)
  const length = month ? new Date(year, number, 0).getDate() : 0
  const days = Array.from({ length }, (_, index) => marks[index + 1] ?? "delivered")
  const { missed, amount } = missedDeliveries(days, price ?? 0)
  const unsure = days.filter((day) => day === "unknown").length
  const names: Record<DeliveryDay, string> = {
    delivered: c("tiffinDelivered"),
    missed: c("tiffinMissed"),
    credited: c("tiffinCredited"),
    unknown: t("notSure"),
  }
  const isAllowed = way === "each" || (way === "flat" && rule === "yes")
  const message = c("tiffinMessage", {
    dates: missed
      .map((day) => showDay(`${month}-${String(day).padStart(2, "0")}`, language))
      .join(", "),
    amount: formatExact(amount),
  })
  const labels: Record<"each" | "flat", CheckKey> = { each: "tiffinEach", flat: "tiffinFlat" }

  return (
    <MoneyCheck
      name="tiffin"
      title="tiffinTitle"
      text="tiffinText"
      onExample={() => {
        setPrice(60)
        setWay("each")
        setMarks({ 4: "missed", 9: "missed", 16: "missed" })
      }}
    >
      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col justify-end gap-2">
          <Label htmlFor={id}>{c("tiffinMonth")}</Label>
          <Input
            id={id}
            type="month"
            value={month}
            className="h-11 text-base"
            onChange={(event) => {
              setMonth(/^\d{4}-\d{2}$/.test(event.target.value) ? event.target.value : "")
              setMarks({})
            }}
          />
        </div>
        <AmountField label={c("tiffinPrice")} value={price} onChange={setPrice} />
      </div>
      <ChoiceRow
        label={c("tiffinHow")}
        options={(["each", "flat"] as const).map((value) => ({ value, text: c(labels[value]) }))}
        value={way}
        onChange={setWay}
      />
      {way === "flat" && <YesNoRow label={c("tiffinRule")} value={rule} onChange={setRule} />}
      {length > 0 && (
        <div className="w-full">
          <p className="mb-2 font-medium">{c("tiffinTap")}</p>
          <div className="grid grid-cols-7 gap-1.5">
            {days.map((day, index) => (
              <button
                key={index}
                type="button"
                aria-label={`${index + 1}: ${names[day]}`}
                onClick={() =>
                  setMarks({
                    ...marks,
                    [index + 1]: order[(order.indexOf(day) + 1) % order.length],
                  })
                }
                className={cn(
                  "h-10 min-w-0 rounded-lg border text-sm tabular-nums outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  looks[day]
                )}
              >
                {index + 1}
              </button>
            ))}
          </div>
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-sm">
            {order.map((day) => (
              <li key={day} className="flex items-center gap-1.5">
                <span className={cn("size-4 rounded border", looks[day])} /> {names[day]}
              </li>
            ))}
          </ul>
        </div>
      )}
      {way !== null && !isAllowed && <CheckResult title={c("tiffinNoRule")} tone="ask" />}
      {isAllowed && price !== null && (
        <CheckResult
          title={amount > 0 ? c("tiffinAsk", { amount: formatExact(amount) }) : c("tiffinNone")}
          tone={amount > 0 ? "ask" : "plain"}
        >
          {unsure > 0 && <p className="text-sm">{c("tiffinUnsure", { count: unsure })}</p>}
          {amount > 0 && (
            <>
              <p className="border-s-2 border-gain ps-3">{message}</p>
              <PillButton
                tone="light"
                className="min-h-10 self-start text-sm"
                onClick={() => void copy(message)}
              >
                <RiFileCopyLine /> {t("copy")}
              </PillButton>
            </>
          )}
        </CheckResult>
      )}
    </MoneyCheck>
  )
}
