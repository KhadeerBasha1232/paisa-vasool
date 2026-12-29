import { RiPhoneFill } from "@remixicon/react"

import { PillButton } from "@/components/pill-button"
import { useLanguage } from "@/hooks/use-language"
import type { ReadyCase } from "@/lib/cases"
import { formatRupees } from "@/lib/format-rupees"
import { FactList } from "@/pages/play/components/fact-list"
import type { OwnSituation } from "@/types/game"

export interface CaseBriefingProps {
  item: ReadyCase
  busy: boolean
  noCallsLeft: boolean
  onStart: (own: OwnSituation) => void
}

/** The player's own case, ready to rehearse. Nothing has to be typed again. */
export function CaseBriefing({ item, busy, noCallsLeft, onStart }: CaseBriefingProps) {
  const { t } = useLanguage()
  const { role, offer, target, topic, facts, plan } = item
  const lineFor = (fact: number) => plan?.points.find((point) => point.fact === fact)?.line ?? ""

  return (
    <section className="flex flex-col gap-5 rounded-xl border bg-card p-5">
      <dl className="grid grid-cols-2 gap-4">
        <div>
          <dt className="text-sm text-muted-foreground">{t("ownOffer")}</dt>
          <dd className="heading text-3xl tabular-nums">{formatRupees(offer)}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted-foreground">{t("ownTarget")}</dt>
          <dd className="heading text-3xl tabular-nums">{formatRupees(target)}</dd>
        </div>
      </dl>
      {facts.length > 0 && <FactList facts={facts.map((text) => ({ icon: "chat", text }))} />}
      <PillButton
        className="min-h-13 w-full text-lg"
        disabled={busy || noCallsLeft}
        onClick={() =>
          onStart({
            role,
            offer,
            target,
            topic,
            facts: facts.map((text, index) => ({ text, line: lineFor(index) })),
          })
        }
      >
        <RiPhoneFill className={busy ? "animate-ring" : undefined} />
        {busy ? t("connecting") : t("startCall")}
      </PillButton>
    </section>
  )
}
