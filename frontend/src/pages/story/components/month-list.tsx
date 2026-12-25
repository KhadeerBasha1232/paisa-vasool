import { useLanguage } from "@/hooks/use-language"
import { formatRupees } from "@/lib/format-rupees"
import { months, type MonthLog } from "@/lib/story-rules"
import { cn } from "@/lib/utils"
import type { StoryText } from "@/types/story"

export interface MonthListProps {
  log: MonthLog[]
  text: StoryText
}

function signed(amount: number) {
  if (amount === 0) return formatRupees(0)
  return `${amount < 0 ? "−" : "+"}${formatRupees(Math.abs(amount))}`
}

/** What each month brought or cost, newest first. */
export function MonthList({ log, text }: MonthListProps) {
  const { t } = useLanguage()
  if (!log.length) return null
  return (
    <section className="flex flex-col gap-3">
      <h2 className="heading text-2xl">{t("storySo")}</h2>
      <ul className="flex flex-col divide-y rounded-xl border bg-card px-4">
        {log
          .map((entry, index) => ({ entry, index }))
          .reverse()
          .map(({ entry, index }) => {
            const money = entry.money + (entry.extra ?? 0)
            const month = months[index]
            const chosen = month.kind === "choice" ? month.costs.indexOf(entry.money) : -1
            return (
              <li key={index} className="flex items-baseline justify-between gap-4 py-3">
                <span className="min-w-0">
                  <span className="font-medium">{text.months[index].name}</span>
                  {chosen >= 0 && (
                    <span className="block text-sm leading-relaxed text-muted-foreground">
                      {text.months[index].outcomes?.[chosen]}
                    </span>
                  )}
                </span>
                <span
                  className={cn(
                    "shrink-0 text-end font-semibold tabular-nums",
                    money + (entry.raise ?? 0) > 0 && "text-gain"
                  )}
                >
                  {entry.raise
                    ? t("storyRaise", { amount: formatRupees(entry.raise) })
                    : signed(money)}
                </span>
              </li>
            )
          })}
      </ul>
    </section>
  )
}
