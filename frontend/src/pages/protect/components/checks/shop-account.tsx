import { useState } from "react"
import { RiAddLine, RiCloseLine } from "@remixicon/react"

import { ExactInput } from "@/components/exact-input"
import { PillButton } from "@/components/pill-button"
import { Input } from "@/components/ui/input"
import { useCheckTexts, type CheckKey } from "@/hooks/use-check-texts"
import { useLanguage } from "@/hooks/use-language"
import { accountTotal, hasRepeat, type AccountKind, type AccountLine } from "@/lib/account-checks"
import { formatExact } from "@/lib/format-rupees"
import { newId } from "@/lib/new-id"
import { toPaise, toRupees } from "@/lib/paise"
import { AmountField } from "@/pages/protect/components/checks/amount-field"
import { CheckResult } from "@/pages/protect/components/checks/check-result"
import { MoneyCheck } from "@/pages/protect/components/checks/money-check"

const kinds: Record<AccountKind, CheckKey> = {
  bought: "accountBought",
  paid: "accountPaid",
  returned: "accountReturned",
}
const newLine = (kind: AccountKind = "bought", amount: number | null = null): AccountLine => ({
  id: newId(),
  kind,
  name: "",
  amount,
})

/** A running account at the local shop. A difference is something to ask about, never blamed. */
export function ShopAccount() {
  const { t } = useLanguage()
  const c = useCheckTexts()
  const [opening, setOpening] = useState<number | null>(null)
  const [lines, setLines] = useState(() => [newLine()])
  const [shop, setShop] = useState<number | null>(null)
  const [bothRight, setBothRight] = useState(false)
  const isTwice = hasRepeat(lines) && !bothRight
  const set = (id: string, change: Partial<AccountLine>) => {
    setBothRight(false)
    setLines(lines.map((line) => (line.id === id ? { ...line, ...change } : line)))
  }
  const isReady = opening !== null && lines.every(({ amount }) => amount !== null)
  const mine = accountTotal(opening ?? 0, lines)
  const gap = shop === null ? null : toRupees(toPaise(shop) - toPaise(mine))

  return (
    <MoneyCheck
      name="account"
      title="accountTitle"
      text="accountText"
      onExample={() => {
        setOpening(600)
        setLines([newLine("bought", 250), newLine("paid", 300), newLine("returned", 50)])
        setShop(550)
        setBothRight(false)
      }}
    >
      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
        <AmountField label={c("accountOpening")} value={opening} onChange={setOpening} />
        <AmountField label={c("accountShop")} value={shop} onChange={setShop} />
      </div>
      <ul className="flex w-full flex-col gap-3">
        {lines.map((line) => (
          <li
            key={line.id}
            className="grid grid-cols-2 gap-2 rounded-xl border p-3 sm:grid-cols-[1fr_1.4fr_1fr_auto]"
          >
            <select
              aria-label={c("accountKind")}
              value={line.kind}
              onChange={(event) => set(line.id, { kind: event.target.value as AccountKind })}
              className="h-11 w-full min-w-0 cursor-pointer rounded-lg border bg-background px-3 text-base outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {Object.entries(kinds).map(([kind, name]) => (
                <option key={kind} value={kind}>
                  {c(name)}
                </option>
              ))}
            </select>
            <Input
              aria-label={t("rowName")}
              placeholder={t("rowName")}
              value={line.name}
              maxLength={40}
              autoComplete="off"
              className="h-11 min-w-0 text-base"
              onChange={(event) => set(line.id, { name: event.target.value })}
            />
            <ExactInput
              label={t("rowAmount")}
              value={line.amount}
              onChange={(amount) => set(line.id, { amount })}
            />
            <button
              type="button"
              aria-label={`${t("remove")} ${line.name || c(kinds[line.kind])}`}
              disabled={lines.length === 1}
              onClick={() => {
                setBothRight(false)
                setLines(lines.filter(({ id }) => id !== line.id))
              }}
              className="grid size-11 place-items-center justify-self-end rounded-full outline-none hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-30"
            >
              <RiCloseLine className="size-5" />
            </button>
          </li>
        ))}
      </ul>
      <PillButton
        tone="light"
        onClick={() => {
          setBothRight(false)
          setLines([...lines, newLine()])
        }}
      >
        <RiAddLine /> {t("billAddRow")}
      </PillButton>
      {isReady && isTwice && (
        <CheckResult title={c("accountTwice")} tone="ask">
          <PillButton
            tone="light"
            className="min-h-10 self-start text-sm"
            onClick={() => setBothRight(true)}
          >
            {c("accountBoth")}
          </PillButton>
        </CheckResult>
      )}
      {isReady && !isTwice && (
        <CheckResult
          title={
            gap === null
              ? c("accountYours", { amount: formatExact(mine) })
              : gap === 0
                ? c("accountMatch")
                : c(gap > 0 ? "accountMore" : "accountLess", { amount: formatExact(Math.abs(gap)) })
          }
          tone={gap === 0 ? "good" : gap === null ? "plain" : "ask"}
        >
          {gap !== null && <p>{c("accountYours", { amount: formatExact(mine) })}</p>}
        </CheckResult>
      )}
      <p className="text-sm text-muted-foreground">{c("accountNote")}</p>
    </MoneyCheck>
  )
}
