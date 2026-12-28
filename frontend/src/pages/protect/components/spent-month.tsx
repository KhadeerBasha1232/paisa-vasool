import { RiCloseLine } from "@remixicon/react"

import { useLanguage } from "@/hooks/use-language"
import { formatRupees } from "@/lib/format-rupees"
import { dayFromNow } from "@/lib/promises"
import { showDay } from "@/lib/show-day"
import { monthBefore, monthOf, spending, useSpending } from "@/lib/spending"
import { spentNames } from "@/pages/protect/lib/spent-names"

const SHOWN = 8

/** Where this month's money went, next to last month. */
export function SpentMonth() {
  const { t, language } = useLanguage()
  const items = useSpending()
  const month = dayFromNow().slice(0, 7)
  const now = monthOf(items, month)
  const before = monthOf(items, monthBefore(month))
  if (items.length === 0) {
    return <p className="text-center text-muted-foreground">{t("spentNone")}</p>
  }
  return (
    <section className="flex flex-col gap-4 rounded-xl border bg-card p-5 sm:p-6">
      <header>
        <h2 className="heading text-2xl">{t("spentMonth")}</h2>
        <p className="heading text-5xl tabular-nums">{formatRupees(now.total)}</p>
        {before.total > 0 && (
          <p className="mt-1 text-muted-foreground">
            {t("spentBefore", { amount: formatRupees(before.total) })}
          </p>
        )}
      </header>
      <ul className="flex flex-col gap-3">
        {now.kinds.map(({ kind, amount }) => (
          <li key={kind}>
            <p className="flex justify-between gap-3">
              <span>{t(spentNames[kind])}</span>
              <span className="font-semibold tabular-nums">{formatRupees(amount)}</span>
            </p>
            <span className="mt-1 block h-2 overflow-hidden rounded-full bg-secondary">
              <span
                className="block h-full rounded-full bg-saffron"
                style={{ width: `${(amount / now.kinds[0].amount) * 100}%` }}
              />
            </span>
          </li>
        ))}
      </ul>
      <ul className="divide-y border-t">
        {items.slice(0, SHOWN).map((item) => (
          <li key={item.id} className="flex items-center gap-3 py-2">
            <span className="min-w-0 flex-1">
              <span className="block truncate">{item.name}</span>
              <span className="text-sm text-muted-foreground">{showDay(item.day, language)}</span>
            </span>
            <span className="tabular-nums">{formatRupees(item.amount)}</span>
            <button
              type="button"
              aria-label={`${t("remove")} ${item.name}`}
              onClick={() => spending.remove(item.id)}
              className="grid size-9 shrink-0 place-items-center rounded-full outline-none hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <RiCloseLine className="size-5" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
