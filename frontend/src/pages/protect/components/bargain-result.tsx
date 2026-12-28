import { useId, useState, type FormEvent } from "react"
import { RiCheckLine, RiRestartLine } from "@remixicon/react"

import { PillButton } from "@/components/pill-button"
import { RupeeInput } from "@/components/rupee-input"
import { Label } from "@/components/ui/label"
import { useLanguage } from "@/hooks/use-language"
import { formatRupees } from "@/lib/format-rupees"
import { AddToJar } from "@/pages/protect/components/add-to-jar"

export interface BargainResultProps {
  id: string
  /** The first price the seller named */
  first: number
  settled: number | null
  onSettle: (price: number) => void
  onRestart: () => void
}

/** Ends a bargain. The saving goes in the jar only when the player says they really paid. */
export function BargainResult({ id, first, settled, onSettle, onRestart }: BargainResultProps) {
  const { t } = useLanguage()
  const field = useId()
  const [asking, setAsking] = useState(false)
  const [price, setPrice] = useState<number | null>(null)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (price) onSettle(price)
  }

  if (settled === null) {
    if (!asking) {
      return (
        <PillButton tone="light" className="h-auto min-h-11 py-2" onClick={() => setAsking(true)}>
          <RiCheckLine /> {t("bargAgreed")}
        </PillButton>
      )
    }
    return (
      <form onSubmit={submit} className="flex w-full flex-col gap-3 rounded-xl border p-4">
        <Label htmlFor={field}>{t("bargFinal")}</Label>
        <RupeeInput id={field} value={price} onChange={setPrice} />
        <PillButton type="submit" disabled={!price} className="h-auto min-h-11 py-2">
          <RiCheckLine /> {t("bargAgreed")}
        </PillButton>
      </form>
    )
  }
  return (
    <div className="flex w-full flex-col items-start gap-3 rounded-xl bg-secondary/60 p-4">
      <p className="text-lg font-medium" role="status">
        {t("bargDone", { amount: formatRupees(settled), first: formatRupees(first) })}
      </p>
      {settled < first && (
        <>
          <p className="leading-relaxed">{t("bargPaid")}</p>
          <AddToJar
            id={`bargain:${id}`}
            label={t("talkTitle")}
            before={first}
            after={settled}
            saved={first - settled}
            evidence="self"
          />
        </>
      )}
      <PillButton tone="light" className="h-auto min-h-11 py-2" onClick={onRestart}>
        <RiRestartLine /> {t("bargNew")}
      </PillButton>
    </div>
  )
}
