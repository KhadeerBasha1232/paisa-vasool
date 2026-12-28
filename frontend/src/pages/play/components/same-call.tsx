import { RiArrowRightLine } from "@remixicon/react"

import { useLanguage } from "@/hooks/use-language"
import { useCallHistory } from "@/lib/call-history"
import { formatRupees } from "@/lib/format-rupees"
import { cn } from "@/lib/utils"
import type { GameResult } from "@/types/game"

/** This call beside the player's first try at it. After a first try, what was still possible. */
export function SameCall({ level, result }: { level: string; result: GameResult }) {
  const { t } = useLanguage()
  // The call that has just ended is already the last one here
  const calls = useCallHistory().filter((call) => call.level === level)
  const left = result.possible - result.gained
  if (calls.length < 2) {
    if (left <= 0) return null
    return (
      <p className="rounded-xl border bg-card p-4 leading-relaxed">
        {t("againOpen", { amount: formatRupees(left) })}
      </p>
    )
  }
  const first = calls[0]
  const change = result.gained - first.gained
  const amount = formatRupees(Math.abs(change))
  const tries = [
    { label: t("firstCall"), gained: first.gained, percent: first.percent, line: first.line },
    {
      label: t("latestCall"),
      gained: result.gained,
      percent: result.percent,
      line: calls[calls.length - 1].line,
    },
  ]
  return (
    <section className="flex animate-rise-in flex-col gap-3 rounded-xl border bg-card p-5">
      <h2 className="text-lg font-semibold">{t("roundAgainTitle")}</h2>
      <div className="grid grid-cols-[1fr_auto_1fr] items-start gap-3">
        {tries.map(({ label, gained, percent, line }, index) => (
          <div key={label} className="contents">
            {index === 1 && <RiArrowRightLine className="mt-8 size-5 shrink-0 text-saffron" />}
            <div className="min-w-0">
              <p className="text-sm text-muted-foreground">{label}</p>
              <p
                className={cn(
                  "heading text-2xl tabular-nums sm:text-3xl",
                  index === 1 && change > 0 && "text-gain"
                )}
              >
                {formatRupees(gained)}
              </p>
              <p className="text-sm">{percent}%</p>
              {line && (
                <p className="mt-1 line-clamp-3 text-sm wrap-anywhere text-muted-foreground">
                  “{line}”
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
      <p className="leading-relaxed font-medium">
        {change === 0
          ? t("againSame")
          : t(change > 0 ? "againMore" : "againLess", { amount })}
      </p>
    </section>
  )
}
