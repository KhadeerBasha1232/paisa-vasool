import { useId, useState, type FormEvent } from "react"
import { RiEyeOffLine } from "@remixicon/react"

import { PillButton } from "@/components/pill-button"
import { RupeeInput } from "@/components/rupee-input"
import { Label } from "@/components/ui/label"
import { useLanguage } from "@/hooks/use-language"

export interface PriceLimitProps {
  limit: number | null
  onChange: (limit: number | null) => void
  /** Used instead of "the most you will pay", such as for a group */
  label?: string
}

/** The player's highest price. Both people look at this phone, so it hides once it is set. */
export function PriceLimit({ limit, onChange, label }: PriceLimitProps) {
  const { t } = useLanguage()
  const id = useId()
  const [draft, setDraft] = useState<number | null>(null)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    onChange(draft)
    setDraft(null)
  }

  if (limit) {
    return (
      <p
        className="flex w-full flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border p-4"
        role="status"
      >
        <RiEyeOffLine className="size-5 shrink-0" />
        <span className="min-w-0 flex-1">{t("bargHidden")}</span>
        <button
          type="button"
          onClick={() => onChange(null)}
          className="rounded-sm py-1 font-medium underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {t("bargChange")}
        </button>
      </p>
    )
  }
  return (
    <form onSubmit={submit} className="flex w-full flex-col gap-3 rounded-xl border p-4">
      <div>
        <h2 className="text-lg font-semibold">{t("bargTitle")}</h2>
        <p className="leading-relaxed text-muted-foreground">{t("bargText")}</p>
      </div>
      <Label htmlFor={id}>{label ?? t("bargLimit")}</Label>
      <RupeeInput id={id} value={draft} onChange={setDraft} />
      <PillButton type="submit" tone="light" disabled={!draft} className="h-auto min-h-11 py-2">
        <RiEyeOffLine /> {t("bargStart")}
      </PillButton>
    </form>
  )
}
