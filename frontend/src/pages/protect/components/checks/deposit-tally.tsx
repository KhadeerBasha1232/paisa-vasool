import { useState, type FormEvent } from "react"
import { RiAddLine, RiArrowGoBackLine } from "@remixicon/react"
import { toast } from "sonner"

import { ChoiceRow } from "@/components/choice-row"
import { PillButton } from "@/components/pill-button"
import { useCheckTexts, type CheckKey } from "@/hooks/use-check-texts"
import { useLanguage } from "@/hooks/use-language"
import { deposits, type DepositEvent } from "@/lib/account-checks"
import { depositLog, useDepositLog, type DepositLog } from "@/lib/deposit-log"
import { formatExact } from "@/lib/format-rupees"
import { AmountField } from "@/pages/protect/components/checks/amount-field"
import { CheckResult } from "@/pages/protect/components/checks/check-result"
import { CountField } from "@/pages/protect/components/checks/count-field"
import { MoneyCheck } from "@/pages/protect/components/checks/money-check"

type Kind = DepositEvent["kind"]
const names: Record<Kind, CheckKey> = {
  taken: "depositTaken",
  returned: "depositReturned",
  refund: "depositRefund",
}
const sample: DepositLog = {
  each: 150,
  events: [
    { id: "1", kind: "taken", value: 4 },
    { id: "2", kind: "returned", value: 3 },
    { id: "3", kind: "refund", value: 300 },
  ],
}

/** Water cans, bottles or cylinders with a deposit. The example is never saved. */
export function DepositTally() {
  const { t } = useLanguage()
  const c = useCheckTexts()
  const saved = useDepositLog()
  const [isSample, setSample] = useState(false)
  const [kind, setKind] = useState<Kind>("taken")
  const [value, setValue] = useState<number | null>(null)
  const { each, events } = isSample ? sample : saved
  const { out, held, due } = deposits(events, each ?? 0)
  const isTooMany = kind === "returned" && (value ?? 0) > out
  const keep = (kept: boolean) => {
    if (!kept) toast.warning(t("storageFailed"))
  }
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!value || isTooMany) return
    keep(depositLog.add(kind, value))
    setValue(null)
  }

  return (
    <MoneyCheck
      name="deposit"
      title="depositTitle"
      text="depositText"
      onExample={isSample ? undefined : () => setSample(true)}
    >
      {!isSample && (
        <>
          <AmountField
            label={c("depositEach")}
            value={each}
            onChange={(amount) => keep(depositLog.setEach(amount))}
          />
          <form onSubmit={submit} className="flex w-full flex-col items-start gap-4">
            <ChoiceRow
              label={c("depositTitle")}
              hideLabel
              options={(["taken", "returned", "refund"] as const).map((one) => ({
                value: one,
                text: c(names[one]),
              }))}
              value={kind}
              onChange={(next) => {
                setKind(next)
                setValue(null)
              }}
            />
            {kind === "refund" ? (
              <AmountField label={c("depositMoney")} value={value} onChange={setValue} />
            ) : (
              <CountField label={c("depositHow")} value={value} onChange={setValue} max={999} />
            )}
            {isTooMany && (
              <p role="alert" className="font-medium text-destructive">
                {c("depositBad")}
              </p>
            )}
            <PillButton type="submit" disabled={!value || isTooMany}>
              <RiAddLine /> {t("add")}
            </PillButton>
          </form>
        </>
      )}
      {events.length > 0 && (
        <>
          <ul className="flex w-full flex-wrap gap-2">
            {events.map((event) => (
              <li key={event.id} className="rounded-lg bg-secondary px-3 py-1.5 text-sm">
                {c(names[event.kind])} ·{" "}
                {event.kind === "refund" ? formatExact(event.value) : event.value}
              </li>
            ))}
          </ul>
          {each !== null && (
            <CheckResult
              title={
                due > 0
                  ? c("depositDue", { amount: formatExact(due) })
                  : due < 0
                    ? c("depositOver", { amount: formatExact(-due) })
                    : c("depositClear")
              }
              tone={due > 0 ? "ask" : "good"}
            >
              <p>{c("depositOut", { count: out, amount: formatExact(held) })}</p>
            </CheckResult>
          )}
          <PillButton
            type="button"
            tone="light"
            className="min-h-10 text-sm"
            onClick={() => (isSample ? setSample(false) : keep(depositLog.undo()))}
          >
            <RiArrowGoBackLine /> {isSample ? t("remove") : c("depositUndo")}
          </PillButton>
        </>
      )}
      <p className="text-sm leading-relaxed text-muted-foreground">{c("depositNote")}</p>
    </MoneyCheck>
  )
}
