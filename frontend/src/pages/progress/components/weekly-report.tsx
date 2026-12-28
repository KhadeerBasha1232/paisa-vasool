import { SpokenSummary } from "@/components/spoken-summary"
import { useLanguage, type TextKey } from "@/hooks/use-language"
import { formatExact } from "@/lib/format-rupees"
import { moneyWeek } from "@/lib/money-week"
import { useMonthlyCosts } from "@/lib/monthly-costs"
import { useOutcomes } from "@/lib/outcomes"
import { usePromises } from "@/lib/promises"

const rows = [
  { figure: "saved", label: "weekSaved" },
  { figure: "recovered", label: "weekBack" },
  { figure: "due_in", label: "weekIn" },
  { figure: "late", label: "weekLate" },
  { figure: "due_out", label: "weekOut" },
  { figure: "monthly", label: "weekMonthly" },
] as const satisfies { figure: string; label: TextKey }[]

/** One look at the week's real money, which can be read aloud. */
export function WeeklyReport() {
  const { t } = useLanguage()
  const week = moneyWeek(useOutcomes().entries, usePromises(), useMonthlyCosts())
  const shown = rows.filter(({ figure }) => week[figure] > 0)
  return (
    <section className="flex flex-col gap-4 rounded-xl border bg-card p-5 sm:p-6">
      <header>
        <h2 className="heading text-2xl">{t("weekTitle")}</h2>
        <p className="mt-1 leading-relaxed text-muted-foreground">
          {t(shown.length ? "weekText" : "weekNone")}
        </p>
      </header>
      {shown.length > 0 && (
        <>
          <dl className="divide-y">
            {shown.map(({ figure, label }) => (
              <div key={figure} className="flex items-baseline justify-between gap-4 py-2.5">
                <dt className="min-w-0 leading-snug">{t(label)}</dt>
                <dd className="shrink-0 font-semibold tabular-nums">{formatExact(week[figure])}</dd>
              </div>
            ))}
          </dl>
          <SpokenSummary about={week} />
        </>
      )}
    </section>
  )
}
