import { useLanguage } from "@/hooks/use-language"
import { formatExact } from "@/lib/format-rupees"
import type { CheckedBill } from "@/types/tools"

/** Every line that was read, so it can be compared with the paper. */
export function BillLines({ bill }: { bill: CheckedBill }) {
  const { t } = useLanguage()
  const rows = [
    ...bill.items.map(({ name, amount, quantity }) => ({
      name: quantity && quantity !== 1 ? `${name} × ${quantity}` : name,
      amount,
    })),
    ...bill.charges,
    ...(bill.discount ? [{ name: t("billDiscount"), amount: -bill.discount }] : []),
  ]
  return (
    <details className="w-full rounded-xl border bg-card">
      <summary className="cursor-pointer rounded-xl p-4 font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
        {t("billLines")}
        {bill.seller && <span className="text-muted-foreground"> · {bill.seller}</span>}
      </summary>
      <ul className="divide-y border-t px-4">
        {rows.map(({ name, amount }, index) => (
          <li key={index} className="flex justify-between gap-4 py-2.5">
            <span className="min-w-0 break-words">{name || "–"}</span>
            <span className="shrink-0 tabular-nums">
              {amount < 0 && "−"}
              {formatExact(Math.abs(amount))}
            </span>
          </li>
        ))}
        {bill.total !== null && (
          <li className="flex justify-between gap-4 py-3 font-semibold">
            <span>{t("billTotal")}</span>
            <span className="tabular-nums">{formatExact(bill.total)}</span>
          </li>
        )}
      </ul>
    </details>
  )
}
