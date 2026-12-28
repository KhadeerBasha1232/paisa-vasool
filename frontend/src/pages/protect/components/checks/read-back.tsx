import { useId, useState, type FormEvent } from "react"
import { RiArrowRightLine, RiEyeOffLine } from "@remixicon/react"

import { PillButton } from "@/components/pill-button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useCheckTexts } from "@/hooks/use-check-texts"
import { useLanguage, type TextKey } from "@/hooks/use-language"
import { isFull, readBack, type Remembered } from "@/lib/account-checks"
import { formatExact } from "@/lib/format-rupees"
import { toPaise, toRupees } from "@/lib/paise"
import { dayFromNow } from "@/lib/promises"
import { showDay } from "@/lib/show-day"
import { AmountField } from "@/pages/protect/components/checks/amount-field"
import { CheckResult } from "@/pages/protect/components/checks/check-result"
import { MoneyCheck } from "@/pages/protect/components/checks/money-check"

const nothing: Remembered = { total: null, paid: null, day: "" }
const names: Record<keyof Remembered, TextKey> = {
  total: "dealPrice",
  paid: "dealPaid",
  day: "dealDay",
}

function AnswerForm({
  start,
  isLast,
  onDone,
}: {
  start: Remembered
  isLast: boolean
  onDone: (answer: Remembered) => void
}) {
  const { t } = useLanguage()
  const c = useCheckTexts()
  const id = useId()
  const [answer, setAnswer] = useState(start)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (isFull(answer)) onDone(answer)
  }
  const isOver = answer.total !== null && answer.paid !== null && answer.paid > answer.total
  return (
    <form onSubmit={submit} className="flex w-full flex-col items-start gap-4">
      <h3 className="text-xl font-semibold">{c(isLast ? "readSecond" : "readFirst")}</h3>
      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-3">
        <AmountField
          label={t("dealPrice")}
          value={answer.total}
          onChange={(total) => setAnswer({ ...answer, total })}
        />
        <AmountField
          label={t("dealPaid")}
          value={answer.paid}
          onChange={(paid) => setAnswer({ ...answer, paid })}
        />
        <div className="flex flex-col justify-end gap-2">
          <Label htmlFor={id}>{t("dealDay")}</Label>
          <Input
            id={id}
            type="date"
            value={answer.day}
            className="h-11 text-base"
            onChange={(event) => setAnswer({ ...answer, day: event.target.value })}
          />
        </div>
      </div>
      {isOver && (
        <p role="alert" className="font-medium text-destructive">
          {t("dealOver")}
        </p>
      )}
      <PillButton type="submit" disabled={!isFull(answer)} className="h-auto min-h-12 py-2">
        {isLast ? <RiArrowRightLine /> : <RiEyeOffLine />}
        {c(isLast ? "readCompare" : "readHide")}
      </PillButton>
    </form>
  )
}

/** Two people say what they agreed, one after the other. Only the differences come back. */
export function ReadBack({ onUse }: { onUse: (deal: Remembered) => void }) {
  const { t, language } = useLanguage()
  const c = useCheckTexts()
  const [answers, setAnswers] = useState<[Remembered, Remembered] | null>(null)
  const [first, setFirst] = useState<Remembered | null>(null)
  /** Whose answer is being filled in or changed. Null shows the comparison. */
  const [turn, setTurn] = useState<0 | 1 | null>(0)
  const [round, setRound] = useState(0)
  const start = (next: 0 | 1 | null) => {
    setTurn(next)
    setRound(round + 1)
  }

  function done(answer: Remembered) {
    if (answers) {
      setAnswers(turn === 0 ? [answer, answers[1]] : [answers[0], answer])
      start(null)
    } else if (turn === 0) {
      setFirst(answer)
      start(1)
    } else {
      setAnswers([first!, answer])
      start(null)
    }
  }

  const result = answers && readBack(...answers)
  const show = (part: keyof Remembered, answer: Remembered) =>
    part === "day" ? showDay(answer.day, language) : formatExact(answer[part] ?? 0)

  return (
    <MoneyCheck
      name="agree"
      title="readTitle"
      text="readText"
      onExample={() => {
        const deal = { total: 3500, paid: 500, day: dayFromNow(7) }
        setFirst(deal)
        setAnswers([deal, { ...deal, paid: 1000 }])
        start(null)
      }}
    >
      {turn !== null && (
        <AnswerForm
          key={round}
          start={answers?.[turn] ?? nothing}
          isLast={turn === 1}
          onDone={done}
        />
      )}
      {turn === null && answers && result && (
        <>
          {result.differs.length === 0 ? (
            <CheckResult title={c("readMatch")} tone="good" />
          ) : (
            <CheckResult title={c("readDiffer")} tone="ask">
              <dl className="divide-y">
                {result.differs.map((part) => (
                  <div key={part} className="flex flex-wrap justify-between gap-x-4 py-2">
                    <dt>{t(names[part])}</dt>
                    <dd className="font-semibold">
                      {show(part, answers[0])} ↔ {show(part, answers[1])}
                    </dd>
                  </div>
                ))}
              </dl>
              {result.rest[0] !== result.rest[1] && (
                <p>
                  {c("readRest", {
                    first: formatExact(result.rest[0]),
                    second: formatExact(result.rest[1]),
                    amount: formatExact(
                      toRupees(Math.abs(toPaise(result.rest[0]) - toPaise(result.rest[1])))
                    ),
                  })}
                </p>
              )}
            </CheckResult>
          )}
          <div className="flex flex-wrap gap-3">
            {result.differs.length === 0 && (
              <PillButton onClick={() => onUse(answers[0])}>{c("readUse")}</PillButton>
            )}
            {([0, 1] as const).map((who) => (
              <PillButton
                key={who}
                tone="light"
                className="h-auto min-h-11 py-2"
                onClick={() => start(who)}
              >
                {c("readFix", { who: c(who === 0 ? "readFirst" : "readSecond") })}
              </PillButton>
            ))}
          </div>
        </>
      )}
      <p className="text-sm leading-relaxed text-muted-foreground">{c("readNote")}</p>
    </MoneyCheck>
  )
}
