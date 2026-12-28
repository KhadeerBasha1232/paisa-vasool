import { useId, useState, type FormEvent } from "react"
import { RiArrowRightLine, RiLoader4Line } from "@remixicon/react"

import { PillButton } from "@/components/pill-button"
import { RupeeInput } from "@/components/rupee-input"
import { Label } from "@/components/ui/label"
import { useLanguage, type TextKey } from "@/hooks/use-language"
import { formatRupees } from "@/lib/format-rupees"
import type { BargainStep } from "@/types/tools"

const reasons: Record<BargainStep["move"], TextKey> = {
  offer: "bargOffer",
  hold: "bargHold",
  accept: "bargAccept",
}

export interface NextOfferProps {
  step: BargainStep | null
  busy: boolean
  /** True when no price was heard, so the player types it */
  askPrice: boolean
  onPrice: (asked: number) => void
  onSay: (step: BargainStep) => void
}

/** The next offer and the words for it. */
export function NextOffer({ step, busy, askPrice, onPrice, onSay }: NextOfferProps) {
  const { t } = useLanguage()
  const id = useId()
  const [asked, setAsked] = useState<number | null>(null)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (asked) onPrice(asked)
  }

  if (busy) {
    return (
      <p className="flex w-full items-center gap-2 rounded-xl bg-saffron/10 p-4" role="status">
        <RiLoader4Line className="size-5 animate-spin" /> {t("thinking")}
      </p>
    )
  }
  if (step) {
    return (
      <div
        className="flex w-full flex-col items-start gap-3 rounded-xl bg-saffron/10 p-4"
        role="status"
      >
        <p className="font-semibold">{t("bargNext")}</p>
        <p className="text-xl leading-snug break-words">{step.line}</p>
        <p className="leading-relaxed text-muted-foreground">
          {t(reasons[step.move], {
            asked: formatRupees(step.asked),
            amount: formatRupees(step.amount),
          })}
        </p>
        <PillButton onClick={() => onSay(step)}>
          {t("talkSend")} <RiArrowRightLine />
        </PillButton>
      </div>
    )
  }
  if (!askPrice) return null
  return (
    <form onSubmit={submit} className="flex w-full flex-col gap-3 rounded-xl bg-saffron/10 p-4">
      <Label htmlFor={id}>{t("bargAsked")}</Label>
      <RupeeInput id={id} value={asked} onChange={setAsked} />
      <PillButton type="submit" disabled={!asked} className="h-auto min-h-11 py-2">
        {t("bargFind")}
      </PillButton>
    </form>
  )
}
