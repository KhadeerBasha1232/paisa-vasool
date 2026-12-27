import { RiCloseLine } from "@remixicon/react"
import { toast } from "sonner"

import { useLanguage } from "@/hooks/use-language"
import { formatExact } from "@/lib/format-rupees"
import { outcomes, useOutcomes, type Outcome } from "@/lib/outcomes"
import { toRupees } from "@/lib/paise"

/** Where the money in the jar came from, and how sure we can be about each part. */
export function OutcomeList() {
  const { t } = useLanguage()
  const { opening, entries } = useOutcomes()
  const savings = entries.filter(({ kind }) => kind === "saving")
  if (!savings.length) return null

  const remove = (entry: Outcome) => {
    outcomes.remove(entry.id)
    toast(t("remove"), { action: { label: t("undo"), onClick: () => outcomes.restore(entry) } })
  }
  return (
    <section className="flex flex-col gap-3">
      <h2 className="heading text-3xl">{t("ledgerTitle")}</h2>
      <ul className="divide-y rounded-xl border bg-card px-4">
        {savings.map((entry) => (
          <li key={entry.id} className="flex items-center gap-3 py-3">
            <span className="min-w-0 flex-1">
              <span className="block font-medium wrap-anywhere">
                {entry.label || t("ledgerAdded")}
              </span>
              <span className="block text-sm text-muted-foreground">
                {t(entry.evidence === "document" ? "evidenceDoc" : "evidenceSelf")}
              </span>
            </span>
            <span className="font-semibold tabular-nums">{formatExact(toRupees(entry.paise))}</span>
            <button
              type="button"
              aria-label={`${t("remove")} ${entry.label}`}
              onClick={() => remove(entry)}
              className="grid size-9 shrink-0 place-items-center rounded-full transition-colors outline-none hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <RiCloseLine className="size-5" />
            </button>
          </li>
        ))}
        {opening > 0 && (
          <li className="flex justify-between gap-3 py-3">
            <span>{t("ledgerOpening")}</span>
            <span className="font-semibold tabular-nums">{formatExact(opening)}</span>
          </li>
        )}
      </ul>
    </section>
  )
}
