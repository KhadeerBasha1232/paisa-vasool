import { useState } from "react"
import { RiArrowRightLine } from "@remixicon/react"

import { PhotoButton } from "@/components/photo-button"
import { PillButton } from "@/components/pill-button"
import { ToolCard } from "@/components/tool-card"
import { ToolPage } from "@/components/tool-page"
import { useLanguage } from "@/hooks/use-language"
import { usePhotoReader } from "@/hooks/use-photo-reader"
import { useStartCase } from "@/hooks/use-start-case"
import { toolsApi } from "@/lib/api/tools-api"
import { formatRupees } from "@/lib/format-rupees"
import type { Offer } from "@/types/tools"

/** A raise that is often worth asking for, as a starting point the player can change */
const ASK_FOR = 1.1

/** Splits the big yearly number into what is certain and what isn't. */
export default function OfferLetterPage() {
  const { t } = useLanguage()
  const startCase = useStartCase()
  const [offer, setOffer] = useState<Offer | null>(null)
  const { busy, send } = usePhotoReader(toolsApi.readOffer, setOffer, "offerNotFound")
  const parts = offer
    ? [
        { label: t("offerFixed"), amount: offer.fixed, look: "bg-gain" },
        { label: t("offerVariable"), amount: offer.variable, look: "bg-saffron" },
        { label: t("offerOnce"), amount: offer.one_time, look: "bg-periwinkle" },
        { label: t("offerAside"), amount: offer.aside, look: "bg-primary/40" },
      ].filter(({ amount }) => amount > 0)
    : []
  const questions = offer
    ? [
        offer.variable > 0 && t("offerAskVariable"),
        offer.variable > 0 && t("offerAskFixed"),
        offer.one_time > 0 && t("offerAskOnce"),
      ].filter((question) => question !== false)
    : []

  return (
    <ToolPage>
      <ToolCard
        character="hr"
        mood="warm"
        title={t("offerTitle")}
        text={t("offerText")}
        privacy={t("billPrivacy")}
      >
        <PhotoButton
          label={busy ? t("billReading") : t("offerPhoto")}
          busy={busy}
          onPhoto={send}
          className="h-auto min-h-12 py-2 whitespace-normal"
        />
        {offer && !busy && (
          <div role="status" className="flex w-full animate-rise-in flex-col gap-5">
            <div>
              <p className="heading text-5xl tabular-nums">
                {formatRupees(Math.round(offer.fixed / 12))}
              </p>
              <p className="mt-1 text-muted-foreground">{t("offerMonthly")}</p>
            </div>
            <div className="flex h-4 w-full overflow-hidden rounded-full" aria-hidden="true">
              {parts.map(({ label, amount, look }) => (
                <span
                  key={label}
                  className={look}
                  style={{ width: `${(amount / offer.total) * 100}%` }}
                />
              ))}
            </div>
            <dl className="flex flex-col gap-2.5">
              {parts.map(({ label, amount, look }) => (
                <div key={label} className="flex items-center gap-3">
                  <span className={`size-3 shrink-0 rounded-full ${look}`} />
                  <dt className="min-w-0 flex-1">{label}</dt>
                  <dd className="font-semibold tabular-nums">{formatRupees(amount)}</dd>
                </div>
              ))}
              <div className="flex items-center gap-3 border-t pt-2.5">
                <dt className="min-w-0 flex-1 font-medium">{t("offerYearly")}</dt>
                <dd className="font-semibold tabular-nums">{formatRupees(offer.total)}</dd>
              </div>
            </dl>
            {questions.length > 0 && (
              <section className="rounded-xl bg-[#fff8f0] p-4">
                <h3 className="font-semibold">{t("offerAskTitle")}</h3>
                <ul className="mt-2 flex list-disc flex-col gap-1.5 ps-5 leading-relaxed">
                  {questions.map((question) => (
                    <li key={question}>{question}</li>
                  ))}
                </ul>
              </section>
            )}
            <p className="text-sm text-muted-foreground">{t("offerNote")}</p>
            <PillButton
              onClick={() =>
                startCase({
                  role: "boss",
                  topic: t("offerTopic"),
                  offer: Math.round(offer.fixed),
                  target: Math.round((offer.fixed * ASK_FOR) / 1000) * 1000,
                })
              }
            >
              {t("offerRehearse")} <RiArrowRightLine />
            </PillButton>
          </div>
        )}
      </ToolCard>
    </ToolPage>
  )
}
