import { useState } from "react"
import type { FormEvent } from "react"
import { RiPhoneFill } from "@remixicon/react"

import { BillPhoto } from "@/components/bill-photo"
import { PillButton } from "@/components/pill-button"
import { RolePicker } from "@/components/role-picker"
import { RupeeInput } from "@/components/rupee-input"
import { Label } from "@/components/ui/label"
import { useLanguage } from "@/hooks/use-language"
import type { OwnRole, OwnSituation } from "@/types/game"

export interface OwnSituationFormProps {
  busy: boolean
  noCallsLeft: boolean
  onStart: (own: OwnSituation) => void
}

const MIN_AMOUNT = 10
const MAX_AMOUNT = 100_000_000
const MIN_GAP = 4

/** Only a role and two amounts, so nothing private has to be typed. */
export function OwnSituationForm({ busy, noCallsLeft, onStart }: OwnSituationFormProps) {
  const { t } = useLanguage()
  const [role, setRole] = useState<OwnRole>("landlord")
  const [offer, setOffer] = useState<number | null>(null)
  const [target, setTarget] = useState<number | null>(null)
  const [failed, setFailed] = useState(false)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const allowed = (amount: number | null): amount is number =>
      amount !== null && amount >= MIN_AMOUNT && amount <= MAX_AMOUNT
    if (!allowed(offer) || !allowed(target) || Math.abs(target - offer) < MIN_GAP) {
      setFailed(true)
      return
    }
    setFailed(false)
    onStart({ role, offer, target })
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4 rounded-xl border bg-card p-5">
      <BillPhoto
        onRead={(bill) => {
          setOffer(bill.amount)
          if (bill.role) setRole(bill.role)
        }}
      />
      <RolePicker role={role} onChange={setRole} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="own-offer">{t("ownOffer")}</Label>
          <RupeeInput id="own-offer" value={offer} onChange={setOffer} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="own-target">{t("ownTarget")}</Label>
          <RupeeInput id="own-target" value={target} onChange={setTarget} />
        </div>
      </div>
      {failed && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {t("ownError")}
        </p>
      )}
      <PillButton type="submit" className="min-h-13 w-full text-lg" disabled={busy || noCallsLeft}>
        <RiPhoneFill className={busy ? "animate-ring" : undefined} />
        {busy ? t("connecting") : t("startCall")}
      </PillButton>
    </form>
  )
}
