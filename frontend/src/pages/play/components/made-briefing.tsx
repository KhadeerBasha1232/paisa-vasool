import { RiPhoneFill } from "@remixicon/react"

import { PillButton } from "@/components/pill-button"
import { useLanguage } from "@/hooks/use-language"
import { formatRupees } from "@/lib/format-rupees"
import type { MadeChallenge } from "@/lib/made-challenge"
import type { OwnSituation } from "@/types/game"

export interface MadeBriefingProps {
  challenge: MadeChallenge
  busy: boolean
  noCallsLeft: boolean
  onStart: (own: OwnSituation) => void
}

/** A friend's challenge. The excuses stay a surprise. */
export function MadeBriefing({ challenge, busy, noCallsLeft, onStart }: MadeBriefingProps) {
  const { t } = useLanguage()
  return (
    <section className="flex flex-col gap-5 rounded-xl border bg-card p-5">
      <dl className="grid grid-cols-2 gap-4">
        <div>
          <dt className="text-sm text-muted-foreground">{t("ownOffer")}</dt>
          <dd className="heading text-3xl tabular-nums">{formatRupees(challenge.offer)}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted-foreground">{t("ownTarget")}</dt>
          <dd className="heading text-3xl tabular-nums">{formatRupees(challenge.target)}</dd>
        </div>
      </dl>
      <PillButton
        className="min-h-13 w-full text-lg"
        disabled={busy || noCallsLeft}
        onClick={() => onStart(challenge)}
      >
        <RiPhoneFill className={busy ? "animate-ring" : undefined} />
        {busy ? t("connecting") : t("startCall")}
      </PillButton>
    </section>
  )
}
