import { useState } from "react"

import { ChoiceRow } from "@/components/choice-row"
import { useCheckTexts } from "@/hooks/use-check-texts"
import { formatExact } from "@/lib/format-rupees"
import { pageLanguage, type LanguageCode } from "@/lib/languages"
import { changeDue } from "@/lib/shop-checks"
import { AmountField } from "@/pages/protect/components/checks/amount-field"
import { CheckResult } from "@/pages/protect/components/checks/check-result"
import { MoneyCheck } from "@/pages/protect/components/checks/money-check"

type Status = "confirmed" | "pending" | "failed"
type Texts = ReturnType<typeof useCheckTexts>

const say = (c: Texts, change: number) =>
  change > 0
    ? c("changeBack", { amount: formatExact(change) })
    : change < 0
      ? c("changeLeft", { amount: formatExact(-change) })
      : c("changeExact")

/** Part cash, part UPI. A payment that isn't clear yet shows both endings and settles nothing. */
export function ChangeCheck({ language: theirs }: { language: LanguageCode }) {
  const c = useCheckTexts()
  const other = useCheckTexts(theirs)
  const [due, setDue] = useState<number | null>(null)
  const [cash, setCash] = useState<number | null>(null)
  const [upi, setUpi] = useState<number | null>(null)
  const [status, setStatus] = useState<Status | null>(null)
  const isReady = due !== null && cash !== null && (upi === null || upi === 0 || status !== null)
  const done = changeDue(due ?? 0, cash ?? 0, upi ?? 0)
  const failed = changeDue(due ?? 0, cash ?? 0, 0)
  const isPending = Boolean(upi) && status === "pending"
  const change = status === "failed" ? failed : done

  return (
    <MoneyCheck
      name="change"
      title="changeTitle"
      text="changeText"
      onExample={() => {
        setDue(765)
        setCash(500)
        setUpi(300)
        setStatus("confirmed")
      }}
    >
      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-3">
        <AmountField label={c("changeDue")} value={due} onChange={setDue} />
        <AmountField label={c("changeCash")} value={cash} onChange={setCash} />
        <AmountField label={c("changeUpi")} value={upi} onChange={setUpi} />
      </div>
      {upi ? (
        <ChoiceRow
          label={c("changeStatus")}
          options={[
            { value: "confirmed", text: c("changeConfirmed") },
            { value: "pending", text: c("changePending") },
            { value: "failed", text: c("changeFailed") },
          ]}
          value={status}
          onChange={setStatus}
        />
      ) : null}
      {isReady &&
        (isPending ? (
          <CheckResult title={c("changeWait")} tone="ask">
            <p>
              {c("changeIfDone")} {say(c, done)}
            </p>
            <p>
              {c("changeIfFailed")} {say(c, failed)}
            </p>
            <p lang={pageLanguage(theirs)}>{other("changeWait")}</p>
          </CheckResult>
        ) : (
          <CheckResult title={say(c, change)} tone={change < 0 ? "ask" : "good"}>
            <p lang={pageLanguage(theirs)}>{say(other, change)}</p>
            <p className="text-muted-foreground tabular-nums">
              {formatExact(cash ?? 0)}
              {status !== "failed" && upi ? ` + ${formatExact(upi)}` : ""} − {formatExact(due ?? 0)}
            </p>
          </CheckResult>
        ))}
    </MoneyCheck>
  )
}
