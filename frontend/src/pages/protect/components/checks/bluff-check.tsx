import { useState } from "react"

import { ChoiceRow } from "@/components/choice-row"
import { PillButton } from "@/components/pill-button"
import { useCheckTexts } from "@/hooks/use-check-texts"
import { useLanguage } from "@/hooks/use-language"
import { formatExact } from "@/lib/format-rupees"
import { judgeBluff, LABOUR, type Bluff } from "@/lib/repair-demo"
import { AmountField } from "@/pages/protect/components/checks/amount-field"
import { CheckResult } from "@/pages/protect/components/checks/check-result"
import { MoneyCheck } from "@/pages/protect/components/checks/money-check"

/** A friend calls the amount that came off a saving. The player says what is wrong with it. */
export function BluffCheck({ fee }: { fee: number }) {
  const { t } = useLanguage()
  const c = useCheckTexts()
  const bills: (Bluff & { off: string; on: string })[] = [
    { removed: LABOUR, added: fee, off: t("proofLabour"), on: t("demoFee") },
    { removed: 600, added: 150, off: c("bluffItem"), on: c("bluffDelivery") },
  ]
  const [place, setPlace] = useState(0)
  const [says, setSays] = useState<"agree" | "doubt" | null>(null)
  const [line, setLine] = useState<"off" | "on" | null>(null)
  const [amount, setAmount] = useState<number | null>(null)
  const [tries, setTries] = useState(0)
  const [isChecked, setChecked] = useState(false)
  const bill = bills[place]
  const answer = { agrees: says === "agree", sawAdded: line === "on", amount }
  const { spotted, counted } = judgeBluff(bill, answer)
  const isRight = spotted && counted
  const isReady = says === "agree" || (says === "doubt" && line !== null && amount !== null)
  const change = (action: () => void) => {
    setChecked(false)
    action()
  }

  return (
    <MoneyCheck name="bluff" title="bluffTitle" text="bluffText">
      <p className="rounded-xl bg-secondary p-4 text-lg">
        {c("bluffSays", { amount: formatExact(bill.removed) })}
      </p>
      <ul className="w-full divide-y rounded-xl border px-4">
        <li className="flex justify-between gap-3 py-2.5">
          {bill.off} <span className="tabular-nums">−{formatExact(bill.removed)}</span>
        </li>
        <li className="flex justify-between gap-3 py-2.5">
          {bill.on} <span className="tabular-nums">+{formatExact(bill.added)}</span>
        </li>
      </ul>
      <ChoiceRow
        label={c("bluffTitle")}
        hideLabel
        options={[
          { value: "agree", text: c("bluffAgree") },
          { value: "doubt", text: c("bluffDoubt") },
        ]}
        value={says}
        onChange={(value) => change(() => setSays(value))}
      />
      {says === "doubt" && (
        <>
          <ChoiceRow
            label={c("bluffWhich")}
            options={[
              { value: "off", text: bill.off },
              { value: "on", text: bill.on },
            ]}
            value={line}
            onChange={(value) => change(() => setLine(value))}
          />
          <AmountField
            label={c("bluffReal")}
            value={amount}
            onChange={(value) => change(() => setAmount(value))}
          />
        </>
      )}
      {!isChecked && (
        <PillButton
          disabled={!isReady}
          onClick={() => {
            setTries(tries + 1)
            setChecked(true)
          }}
        >
          {c("bluffCheck")}
        </PillButton>
      )}
      {isChecked && (
        <CheckResult
          title={c(isRight ? (tries === 1 ? "bluffFirst" : "bluffLater") : "bluffDoubt")}
          tone={isRight ? "good" : "ask"}
        >
          <p>{c(spotted ? "bluffSpotted" : "bluffMissed")}</p>
          {says === "doubt" && (
            <p>
              {counted
                ? c("bluffCounted", {
                    removed: formatExact(bill.removed),
                    added: formatExact(bill.added),
                    net: formatExact(bill.removed - bill.added),
                  })
                : c("bluffWrong")}
            </p>
          )}
        </CheckResult>
      )}
      {isChecked && isRight && place + 1 < bills.length && (
        <PillButton
          onClick={() => {
            setPlace(place + 1)
            setSays(null)
            setLine(null)
            setAmount(null)
            setTries(0)
            setChecked(false)
          }}
        >
          {c("bluffNext")}
        </PillButton>
      )}
      <p className="text-sm text-muted-foreground">{c("bluffNote")}</p>
    </MoneyCheck>
  )
}
