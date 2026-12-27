import { RiCloseLine } from "@remixicon/react"

import { ChoiceRow } from "@/components/choice-row"
import { ExactInput } from "@/components/exact-input"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useLanguage, type TextKey } from "@/hooks/use-language"
import { formatExact } from "@/lib/format-rupees"
import { costOf, quoteParts, type QuoteCard } from "@/lib/quote-choice"
import type { QuotePart, QuoteTerms } from "@/types/tools"

export interface QuoteFormProps {
  quote: QuoteCard
  name: string
  onChange: (quote: QuoteCard) => void
  onRemove: () => void
}

export const partNames: Record<QuotePart, TextKey> = {
  installation: "qInstall",
  delivery: "qDelivery",
  tax: "qTax",
}

/** One quote and its conditions. What the paper doesn't say stays "not sure". */
export function QuoteForm({ quote, name, onChange, onRemove }: QuoteFormProps) {
  const { t } = useLanguage()
  const { id, bill, terms, extra, days } = quote
  const cost = costOf(quote)
  const setTerms = (part: Partial<QuoteTerms>) =>
    onChange({ ...quote, terms: { ...terms, ...part } })
  const count = (text: string) => {
    const digits = text.replace(/\D/g, "").slice(0, 3)
    return digits ? Number(digits) : null
  }

  return (
    <li className="rounded-xl border">
      <div className="flex items-center gap-3 p-3">
        <span className="min-w-0 flex-1 truncate font-semibold">{name}</span>
        <span className="font-semibold tabular-nums">
          {cost.amount === null
            ? "–"
            : cost.complete
              ? formatExact(cost.amount)
              : t("qAtLeast", { amount: formatExact(cost.amount) })}
        </span>
        <button
          type="button"
          aria-label={`${t("remove")} ${name}`}
          onClick={onRemove}
          className="grid size-9 place-items-center rounded-full outline-none hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <RiCloseLine className="size-5" />
        </button>
      </div>
      <details open className="border-t">
        <summary className="cursor-pointer rounded-xl p-3 text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
          {t("qTerms")}
        </summary>
        <div className="flex flex-col gap-4 px-3 pb-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor={`${id}-total`}>{t("billTotal")}</Label>
            <ExactInput
              id={`${id}-total`}
              value={bill.total}
              onChange={(total) => onChange({ ...quote, bill: { ...bill, total } })}
            />
          </div>
          {quoteParts.map((part) => (
            <div key={part} className="flex flex-col gap-2">
              <ChoiceRow
                label={t(partNames[part])}
                options={[
                  { value: "included", text: t("qIn") },
                  { value: "extra", text: t("qExtra") },
                  { value: "unknown", text: t("notSure") },
                ]}
                value={terms[part]}
                onChange={(answer) => setTerms({ [part]: answer })}
              />
              {terms[part] === "extra" && (
                <ExactInput
                  label={`${t(partNames[part])} · ${t("rowAmount")}`}
                  value={extra[part] ?? null}
                  onChange={(amount) =>
                    onChange({ ...quote, extra: { ...extra, [part]: amount } })
                  }
                />
              )}
            </div>
          ))}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col justify-end gap-2">
              <Label htmlFor={`${id}-warranty`}>{t("qWarranty")}</Label>
              <Input
                id={`${id}-warranty`}
                inputMode="numeric"
                autoComplete="off"
                value={terms.warranty_months ?? ""}
                className="h-11 text-base tabular-nums"
                onChange={(event) => setTerms({ warranty_months: count(event.target.value) })}
              />
            </div>
            <div className="flex flex-col justify-end gap-2">
              <Label htmlFor={`${id}-days`}>{t("qDays")}</Label>
              <Input
                id={`${id}-days`}
                inputMode="numeric"
                autoComplete="off"
                value={days ?? ""}
                className="h-11 text-base tabular-nums"
                onChange={(event) => onChange({ ...quote, days: count(event.target.value) })}
              />
            </div>
          </div>
          {terms.not_included && (
            <p className="text-sm leading-relaxed break-words">
              {t("qLeftOut", { text: terms.not_included })}
            </p>
          )}
        </div>
      </details>
    </li>
  )
}
