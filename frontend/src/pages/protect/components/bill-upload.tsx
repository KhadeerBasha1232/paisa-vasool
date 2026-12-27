import { useState } from "react"

import { useLanguage } from "@/hooks/use-language"
import { BillReader } from "@/pages/protect/components/bill-reader"
import { BillReview } from "@/pages/protect/components/bill-review"
import { FindingCard } from "@/pages/protect/components/finding-card"
import type { CheckedBill } from "@/types/tools"

interface Props {
  id: string
  label: string
  bill: CheckedBill | null
  onChange: (bill: CheckedBill | null) => void
}

/** One of the two bills to compare: read, reviewed and corrected. */
export function BillUpload({ id, label, bill, onChange }: Props) {
  const { t } = useLanguage()
  const [picture, setPicture] = useState<Blob | null>(null)
  return (
    <section className="flex w-full min-w-0 flex-col gap-3 rounded-xl border p-3.5 sm:p-4">
      <h2 className="font-semibold">{label}</h2>
      <BillReader
        hasBill={bill !== null}
        onRead={(read, photo) => {
          setPicture(photo)
          onChange(read)
        }}
      />
      {bill && (
        <>
          <BillReview id={id} bill={bill} picture={picture} onChange={onChange} />
          {bill.findings.length > 0 && (
            <>
              <h3 className="font-medium">{t("billFindings", { count: bill.findings.length })}</h3>
              <ul className="flex flex-col gap-2">
                {bill.findings.map((finding, index) => (
                  <FindingCard key={index} finding={finding} />
                ))}
              </ul>
            </>
          )}
        </>
      )}
    </section>
  )
}
