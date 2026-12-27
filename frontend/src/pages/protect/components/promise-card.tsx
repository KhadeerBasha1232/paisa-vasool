import { useState } from "react"
import {
  RiAddLine,
  RiArrowGoBackLine,
  RiCalendarEventLine,
  RiCloseLine,
  RiWhatsappLine,
} from "@remixicon/react"

import { PillButton } from "@/components/pill-button"
import { TranslateMessage } from "@/components/translate-message"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useLanguage } from "@/hooks/use-language"
import { saveReminder } from "@/lib/calendar-file"
import { formatExact } from "@/lib/format-rupees"
import { pillClass } from "@/lib/pill-class"
import { balanceOf, dayFromNow, daysLate, promises, type MoneyPromise } from "@/lib/promises"
import { whatsAppLink } from "@/lib/share"
import { cn } from "@/lib/utils"
import { PaymentForm } from "@/pages/protect/components/payment-form"

const tones = ["remind1", "remind2", "remind3"] as const
const DAYS_TO_ANSWER = 5
const link =
  "flex w-fit items-center gap-1.5 rounded-sm text-sm font-medium underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"

/** Friendly before the day, and firmer the longer it takes */
function startTone(late: number) {
  if (late <= 0) return 0
  return late < 14 ? 1 : 2
}

/** One promise: what is left, what was paid, and a reminder that gets firmer. */
export function PromiseCard({ promise }: { promise: MoneyPromise }) {
  const { t, language } = useLanguage()
  const { due, name, next, payments = [] } = promise
  const { paid, left } = balanceOf(promise)
  const late = due ? daysLate(due) : 0
  const [tone, setTone] = useState(() => startTone(late))
  const [paying, setPaying] = useState(false)
  const toMe = promise.direction !== "out"
  const day = (date: string) =>
    new Date(`${date}T00:00`).toLocaleDateString(language.replace("od-", "or-"), {
      day: "numeric",
      month: "long",
    })
  const asked = formatExact(next ?? left)
  const message = due
    ? t(tones[tone], {
        name,
        amount: asked,
        date: day(due),
        deadline: day(dayFromNow(DAYS_TO_ANSWER)),
      })
    : t("proAskDate", { name, amount: asked })

  return (
    <li className="flex flex-col gap-3 rounded-xl border bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-lg font-semibold">{name}</p>
          {!toMe && <p className="text-sm text-muted-foreground">{t("proByMe")}</p>}
        </div>
        <p className="shrink-0 text-end">
          <span className="heading block text-2xl tabular-nums">{formatExact(left)}</span>
          {paid > 0 && left > 0 && (
            <span className="text-sm text-muted-foreground">{t("proLeft")}</span>
          )}
        </p>
      </div>

      {left > 0 && (
        <div className="text-sm text-muted-foreground">
          <p className={cn(late > 0 && "font-medium text-[#a52d0b]")}>
            {!due
              ? t("proNoDay")
              : late > 0
                ? t("promiseLate", { count: late })
                : late === 0
                  ? t("promiseToday")
                  : t("promiseDue", { date: day(due) })}
          </p>
          {next && <p>{t("proPart", { amount: formatExact(next) })}</p>}
        </div>
      )}
      {left > 0 && !due && (
        <div className="flex flex-col gap-2">
          <Label htmlFor={`due-${promise.id}`}>{t("promiseWhen")}</Label>
          <Input
            id={`due-${promise.id}`}
            type="date"
            className="h-11 text-base sm:w-56"
            min={dayFromNow()}
            onChange={(event) => {
              // A year that is still being typed gives a date long ago
              const { value } = event.target
              if (value >= dayFromNow()) promises.setDue(promise.id, value)
            }}
          />
        </div>
      )}

      {payments.length > 0 && (
        <div className="rounded-lg bg-secondary p-3">
          <ul className="flex flex-col gap-1">
            {payments.map((payment) => (
              <li key={payment.id} className="flex justify-between gap-3">
                <span>{day(payment.day)}</span>
                <span className="font-semibold tabular-nums">{formatExact(payment.amount)}</span>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className={cn(link, "mt-2")}
            onClick={() => promises.undoPayment(promise.id)}
          >
            <RiArrowGoBackLine className="size-4" /> {t("undo")}
          </button>
        </div>
      )}
      {toMe && paid > 0 && (
        <p className="text-sm leading-relaxed">{t("proBack", { amount: formatExact(paid) })}</p>
      )}

      {left === 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" className="font-semibold text-gain">
            {t("proClear")}
          </p>
          <button type="button" className={link} onClick={() => promises.remove(promise.id)}>
            <RiCloseLine className="size-4" /> {t("remove")}
          </button>
        </div>
      ) : (
        <>
          {toMe && (
            <>
              <p className="rounded-lg bg-secondary p-3 leading-relaxed break-words">{message}</p>
              {due && (
                <div className="flex gap-4">
                  {tone > 0 && (
                    <button type="button" onClick={() => setTone(tone - 1)} className={link}>
                      {t("promiseSofter")}
                    </button>
                  )}
                  {tone < tones.length - 1 && (
                    <button type="button" onClick={() => setTone(tone + 1)} className={link}>
                      {t("promiseNextTone")}
                    </button>
                  )}
                </div>
              )}
            </>
          )}
          <div className="flex flex-wrap gap-3">
            {toMe && (
              <a
                href={whatsAppLink(message)}
                target="_blank"
                rel="noreferrer"
                className={pillClass("dark", "h-11 px-5")}
              >
                <RiWhatsappLine /> {t("promiseRemind")}
              </a>
            )}
            {!paying && (
              <PillButton tone="light" className="h-11 px-5" onClick={() => setPaying(true)}>
                <RiAddLine /> {t("proAddPay")}
              </PillButton>
            )}
          </div>
          {paying && (
            <PaymentForm
              key={payments.length}
              promise={promise}
              onDone={() => setPaying(false)}
            />
          )}
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {due && (
              <button
                type="button"
                className={link}
                onClick={() => saveReminder(due, `${name} · ${asked}`, toMe ? message : "")}
              >
                <RiCalendarEventLine className="size-4.5 text-saffron" /> {t("remindMe")}
              </button>
            )}
            <button type="button" className={link} onClick={() => promises.remove(promise.id)}>
              <RiCloseLine className="size-4" /> {t("remove")}
            </button>
          </div>
          {toMe && (
            <details>
              <summary className="cursor-pointer rounded-sm text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
                {t("theirLanguage")}
              </summary>
              <div className="mt-3 flex flex-col gap-3">
                <TranslateMessage key={language} text={message} source={language} />
              </div>
            </details>
          )}
        </>
      )}
    </li>
  )
}
