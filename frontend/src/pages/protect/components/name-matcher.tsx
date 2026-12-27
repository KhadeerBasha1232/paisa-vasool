import { useState } from "react"
import { RiLoader4Line, RiSearchEyeLine } from "@remixicon/react"
import { toast } from "sonner"

import { ChoiceRow } from "@/components/choice-row"
import { PillButton } from "@/components/pill-button"
import { useLanguage } from "@/hooks/use-language"
import { toolsApi } from "@/lib/api/tools-api"
import { loneNames, type SameNames } from "@/lib/bill-comparison"
import { toolErrorKey } from "@/lib/tool-error"
import type { CheckedBill } from "@/types/tools"

export interface NameMatcherProps {
  first: CheckedBill
  last: CheckedBill
  same: SameNames
  onChange: (same: SameNames) => void
}

/** Finds items that were renamed or written in another script. The player confirms each one. */
export function NameMatcher({ first, last, same, onChange }: NameMatcherProps) {
  const { t } = useLanguage()
  const [busy, setBusy] = useState(false)
  const [pairs, setPairs] = useState<{ first: string; last: string }[] | null>(null)
  const [different, setDifferent] = useState<string[]>([])
  const lone = loneNames(first, last)
  if (!lone.first.length || !lone.last.length) return null

  async function find() {
    setBusy(true)
    try {
      setPairs(await toolsApi.matchNames(lone.first, lone.last))
    } catch (error) {
      toast.error(t(toolErrorKey(error)))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="flex w-full flex-col items-start gap-3 rounded-xl border p-4">
      <h3 className="font-semibold">{t("matchTitle")}</h3>
      {!pairs && (
        <PillButton
          tone="light"
          className="h-auto min-h-11 py-2"
          disabled={busy}
          onClick={() => void find()}
        >
          {busy ? <RiLoader4Line className="animate-spin" /> : <RiSearchEyeLine />}
          {t("matchFind")}
        </PillButton>
      )}
      {pairs?.length === 0 && <p role="status">{t("matchNone")}</p>}
      {pairs?.map((pair) => (
        <ChoiceRow
          key={pair.last}
          label={`${pair.first} = ${pair.last}?`}
          options={[
            { value: "same", text: t("matchYes") },
            { value: "different", text: t("matchNo") },
          ]}
          value={same[pair.last] ? "same" : different.includes(pair.last) ? "different" : null}
          onChange={(answer) => {
            const others = Object.fromEntries(
              Object.entries(same).filter(([name]) => name !== pair.last)
            )
            const isSame = answer === "same"
            onChange(isSame ? { ...others, [pair.last]: pair.first } : others)
            setDifferent(
              isSame ? different.filter((name) => name !== pair.last) : [...different, pair.last]
            )
          }}
        />
      ))}
    </section>
  )
}
