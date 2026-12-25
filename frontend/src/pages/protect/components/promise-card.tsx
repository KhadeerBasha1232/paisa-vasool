import { useState } from "react"
import { RiCheckLine, RiWhatsappLine } from "@remixicon/react"

import { PillButton } from "@/components/pill-button"
import { useLanguage } from "@/hooks/use-language"
import { audioPlayer } from "@/lib/audio-player"
import { formatRupees } from "@/lib/format-rupees"
import { pillClass } from "@/lib/pill-class"
import { dayFromNow, daysLate, promises, type MoneyPromise } from "@/lib/promises"
import { whatsAppLink } from "@/lib/share"
import { cn } from "@/lib/utils"

const tones = ["remind1", "remind2", "remind3"] as const
const DAYS_TO_ANSWER = 5

/** Friendly before the day, and firmer the longer it takes */
function startTone(late: number) {
  if (late <= 0) return 0
  return late < 14 ? 1 : 2
}

/** One promise with a reminder that gets firmer. */
export function PromiseCard({ promise }: { promise: MoneyPromise }) {
  const { t, language } = useLanguage()
  const late = daysLate(promise.due)
  const [tone, setTone] = useState(() => startTone(late))
  const day = (date: string) =>
    new Date(`${date}T00:00`).toLocaleDateString(language.replace("od-", "or-"), {
      day: "numeric",
      month: "long",
    })
  const message = t(tones[tone], {
    name: promise.name,
    amount: formatRupees(promise.amount),
    date: day(promise.due),
    deadline: day(dayFromNow(DAYS_TO_ANSWER)),
  })

  const paid = () => {
    audioPlayer.unlock()
    audioPlayer.coins()
    promises.remove(promise.id)
  }

  return (
    <li className="flex flex-col gap-3 rounded-xl border bg-card p-4">
      <div className="flex items-baseline justify-between gap-3">
        <span className="min-w-0 truncate text-lg font-semibold">{promise.name}</span>
        <span className="heading text-2xl tabular-nums">{formatRupees(promise.amount)}</span>
      </div>
      <p className={cn("text-sm text-muted-foreground", late > 0 && "font-medium text-[#a52d0b]")}>
        {late > 0
          ? t("promiseLate", { count: late })
          : late === 0
            ? t("promiseToday")
            : t("promiseDue", { date: day(promise.due) })}
      </p>
      <p className="rounded-lg bg-secondary p-3 leading-relaxed break-words">{message}</p>
      <div className="flex gap-4 text-sm font-medium">
        {tone > 0 && (
          <button
            type="button"
            onClick={() => setTone(tone - 1)}
            className="rounded-sm underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {t("promiseSofter")}
          </button>
        )}
        {tone < tones.length - 1 && (
          <button
            type="button"
            onClick={() => setTone(tone + 1)}
            className="rounded-sm underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {t("promiseNextTone")}
          </button>
        )}
      </div>
      <div className="flex flex-wrap gap-3">
        <a
          href={whatsAppLink(message)}
          target="_blank"
          rel="noreferrer"
          className={pillClass("dark", "h-11 px-5")}
        >
          <RiWhatsappLine /> {t("promiseRemind")}
        </a>
        <PillButton tone="light" className="h-11 px-5" onClick={paid}>
          <RiCheckLine /> {t("promisePaid")}
        </PillButton>
      </div>
    </li>
  )
}
