import { useState } from "react"
import { toast } from "sonner"

import { PillButton } from "@/components/pill-button"
import { SpeakOrType } from "@/components/speak-or-type"
import { UnderTheHood } from "@/components/under-the-hood"
import { useCheckTexts } from "@/hooks/use-check-texts"
import { useLanguage } from "@/hooks/use-language"
import { toolsApi } from "@/lib/api/tools-api"
import { formatExact } from "@/lib/format-rupees"
import type { LanguageCode } from "@/lib/languages"
import { compareOffers } from "@/lib/shop-checks"
import { toolErrorKey } from "@/lib/tool-error"
import { AmountField } from "@/pages/protect/components/checks/amount-field"
import { CheckResult } from "@/pages/protect/components/checks/check-result"
import { MoneyCheck } from "@/pages/protect/components/checks/money-check"
import type { TwoOffers as Found } from "@/types/tools"

export interface TwoOffersProps {
  language: LanguageCode
  /** Starts a bargain from the seller's own price. Left out while no highest price is set. */
  onBargain?: (words: string, price: number) => void
}

/** One price to collect it and one delivered. The cost of the trip stays with the player. */
export function TwoOffers({ language: theirs, onBargain }: TwoOffersProps) {
  const { t } = useLanguage()
  const c = useCheckTexts()
  const [found, setFound] = useState<Found | null>(null)
  const [busy, setBusy] = useState(false)
  const [collect, setCollect] = useState<number | null>(null)
  const [delivered, setDelivered] = useState<number | null>(null)
  const [trip, setTrip] = useState<number | null>(null)
  const isReady = collect !== null && delivered !== null && trip !== null
  const { withTrip, gap } = compareOffers(collect ?? 0, delivered ?? 0, trip ?? 0)
  const theirPrice = gap > 0 ? delivered : collect

  async function read(said: string | Blob) {
    if (!said || busy) return
    setBusy(true)
    try {
      const offers = await toolsApi.readOffers(said, theirs)
      setFound(offers)
      setCollect(offers.collect)
      setDelivered(offers.delivered)
    } catch (error) {
      toast.error(t(toolErrorKey(error, "notHeard")))
    } finally {
      setBusy(false)
    }
  }

  return (
    <MoneyCheck
      name="offers"
      title="offersTitle"
      text="offersText"
      onExample={() => {
        setFound(null)
        setCollect(650)
        setDelivered(720)
        setTrip(100)
      }}
    >
      <SpeakOrType
        key={found?.said}
        label={c("offersSay")}
        placeholder={c("offersText")}
        submitText={t("send")}
        busyText={busy ? t("thinking") : null}
        maxLength={300}
        onSend={(said) => void read(said)}
      />
      {found && (
        <div className="w-full rounded-xl bg-secondary/60 p-4">
          <p className="break-words">“{found.said}”</p>
          {(found.collect === null || found.delivered === null) && (
            <p className="mt-2 font-medium text-[#b84a00]">{c("offersUnclear")}</p>
          )}
          {found.extra && <p className="mt-2 font-medium text-[#b84a00]">{c("groupExtra")}</p>}
        </div>
      )}
      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-3">
        <AmountField label={c("offersCollect")} value={collect} onChange={setCollect} />
        <AmountField label={c("offersDelivered")} value={delivered} onChange={setDelivered} />
        <AmountField label={c("offersTrip")} value={trip} onChange={setTrip} />
      </div>
      <p className="text-sm text-muted-foreground">{c("offersPrivate")}</p>
      {isReady && (
        <CheckResult
          title={
            gap === 0
              ? c("sameCost")
              : c(gap > 0 ? "offersDeliveredWins" : "offersCollectWins", {
                  amount: formatExact(Math.abs(gap)),
                  total: formatExact(withTrip),
                })
          }
          tone="good"
        >
          {onBargain && !found?.extra && theirPrice && Number.isInteger(theirPrice) ? (
            <PillButton
              type="button"
              className="h-auto min-h-11 self-start py-2"
              onClick={() => onBargain(formatExact(theirPrice), theirPrice)}
            >
              {c("offersBargain", { amount: formatExact(theirPrice) })}
            </PillButton>
          ) : null}
        </CheckResult>
      )}
      {found && <UnderTheHood steps={found.steps} />}
    </MoneyCheck>
  )
}
