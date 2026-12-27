import { useLanguage } from "@/hooks/use-language"
import { plans, totals } from "@/lib/emi-trap"
import { formatRupees } from "@/lib/format-rupees"
import { cn } from "@/lib/utils"

export interface PlanTableProps {
  /** The second plan has been offered */
  second: boolean
  /** The player knows for how many months the second plan runs */
  known: boolean
}

/** Both plans side by side. A term that wasn't said stays unknown, and so does the total. */
export function PlanTable({ second, known }: PlanTableProps) {
  const { t } = useLanguage()
  const { first, second: longer } = plans
  const missing = t("trapUnknown")
  const rows = [
    { name: t("emiMonthly"), first: formatRupees(first.monthly), last: formatRupees(longer.monthly) },
    { name: t("emiMonths"), first: String(first.months), last: known ? String(longer.months) : null },
    { name: t("trapFee"), first: formatRupees(first.fee), last: formatRupees(longer.fee) },
    { name: t("emiTotal"), first: formatRupees(totals.first), last: known ? formatRupees(totals.second) : null },
  ]
  return (
    <table className="w-full rounded-xl border text-start leading-snug">
      <thead>
        <tr className="border-b text-sm">
          <td className="p-2.5" />
          <th scope="col" className="p-2.5 text-end font-semibold">
            {t("trapFirst")}
          </th>
          {second && (
            <th scope="col" className="p-2.5 text-end font-semibold">
              {t("trapSecond")}
            </th>
          )}
        </tr>
      </thead>
      <tbody className="divide-y">
        {rows.map((row) => (
          <tr key={row.name}>
            <th scope="row" className="p-2.5 text-start text-sm font-normal text-muted-foreground">
              {row.name}
            </th>
            <td className="p-2.5 text-end tabular-nums">{row.first}</td>
            {second && (
              <td
                className={cn(
                  "p-2.5 text-end tabular-nums",
                  row.last ? "font-semibold" : "text-sm text-[#b84a00]"
                )}
              >
                {row.last ?? missing}
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
