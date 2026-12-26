import { useState } from "react"
import { PhotoButton } from "@/components/photo-button"
import { Input } from "@/components/ui/input"
import { useLanguage } from "@/hooks/use-language"
import { usePhotoReader } from "@/hooks/use-photo-reader"
import { toolsApi } from "@/lib/api/tools-api"
import { BillLines } from "@/pages/protect/components/bill-lines"
import { FindingCard } from "@/pages/protect/components/finding-card"
import type { CheckedBill } from "@/types/tools"

interface Props {
  label: string
  bill: CheckedBill | null
  onChange: (bill: CheckedBill | null) => void
}

export function BillUpload({ label, bill, onChange }: Props) {
  const { t } = useLanguage()
  const [original, setOriginal] = useState(bill)
  const { busy, send } = usePhotoReader(
    toolsApi.checkBill,
    (read) => {
      setOriginal(read)
      onChange(read)
    },
    "billNoLines"
  )
  return (
    <section className="flex w-full flex-col gap-3 rounded-xl border p-4">
      <h2 className="font-semibold">{label}</h2>
      <PhotoButton
        busy={busy}
        label={busy ? t("billReading") : bill ? t("billAgain") : t("billCheckPhoto")}
        className="h-auto min-h-12 self-start py-2"
        onPhoto={(file) => {
          onChange(null)
          send(file)
        }}
      />
      {bill && original && (
        <>
          <BillLines bill={original} />
          <label className="flex flex-wrap items-center gap-3">
            {t("billTotal")} (₹)
            <Input
              className="w-40"
              type="number"
              min="0"
              max="100000000"
              step="0.01"
              inputMode="decimal"
              required
              defaultValue={bill.total ?? ""}
              onChange={(e) =>
                onChange({
                  ...bill,
                  total: e.target.validity.valid ? e.target.valueAsNumber : null,
                })
              }
            />
          </label>
          {original.findings.length > 0 && (
            <>
              <h3 className="font-medium">
                {t("billLines")} · {t("billFindings", { count: original.findings.length })}
              </h3>
              <ul className="flex flex-col gap-2">
                {original.findings.map((finding, i) => (
                  <FindingCard key={i} finding={finding} />
                ))}
              </ul>
            </>
          )}
        </>
      )}
    </section>
  )
}
