import { useState } from "react"
import { RiArrowRightLine, RiCloseLine } from "@remixicon/react"

import { PhotoButton } from "@/components/photo-button"
import { PillButton } from "@/components/pill-button"
import { ToolCard } from "@/components/tool-card"
import { ToolPage } from "@/components/tool-page"
import { useLanguage } from "@/hooks/use-language"
import { usePhotoReader } from "@/hooks/use-photo-reader"
import { useStartCase } from "@/hooks/use-start-case"
import { toolsApi } from "@/lib/api/tools-api"
import { compareQuotes, quoteTotal } from "@/lib/compare-quotes"
import { formatRupees } from "@/lib/format-rupees"
import { cn } from "@/lib/utils"
import type { CheckedBill } from "@/types/tools"

const MAX_QUOTES = 3

/** Puts two or three quotes side by side and shows where they differ. */
export default function QuotesPage() {
  const { t } = useLanguage()
  const startCase = useStartCase()
  const [quotes, setQuotes] = useState<CheckedBill[]>([])
  const { busy, send } = usePhotoReader(
    toolsApi.checkBill,
    (quote) => setQuotes((current) => [...current, quote].slice(0, MAX_QUOTES)),
    "billNoLines"
  )
  const totals = quotes.map(quoteTotal)
  const lowest = Math.min(...totals)
  const highest = Math.max(...totals)
  const items = compareQuotes(quotes)
  const nameOf = (place: number) => quotes[place].seller || t("quotesShop", { count: place + 1 })
  const ask = t("quotesAsk", { amount: formatRupees(lowest) })

  return (
    <ToolPage>
      <ToolCard
        character="repair"
        mood={quotes.length > 1 ? "hurt" : "warm"}
        title={t("quotesTitle")}
        text={t("quotesText")}
        privacy={t("billPrivacy")}
      >
        {quotes.length < MAX_QUOTES && (
          <PhotoButton
            label={busy ? t("billReading") : t("quotesAdd")}
            busy={busy}
            onPhoto={send}
          />
        )}
        {quotes.length > 0 && (
          <ul className="flex w-full flex-col gap-2">
            {quotes.map((_, place) => (
              <li key={place} className="flex items-center gap-3 rounded-lg border p-3">
                <span className="min-w-0 flex-1 truncate font-medium">{nameOf(place)}</span>
                <span
                  className={cn(
                    "font-semibold tabular-nums",
                    quotes.length > 1 && totals[place] === lowest && "text-gain"
                  )}
                >
                  {formatRupees(totals[place])}
                </span>
                <button
                  type="button"
                  aria-label={`${t("remove")} ${nameOf(place)}`}
                  onClick={() => setQuotes(quotes.filter((_, index) => index !== place))}
                  className="grid size-9 place-items-center rounded-full outline-none hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <RiCloseLine className="size-5" />
                </button>
              </li>
            ))}
          </ul>
        )}
        {quotes.length === 1 && <p className="text-muted-foreground">{t("quotesNeed")}</p>}
        {quotes.length > 1 && (
          <div role="status" className="flex w-full animate-rise-in flex-col gap-4">
            <p className="text-lg leading-relaxed">
              {t("quotesGap", { amount: formatRupees(highest - lowest) })}
            </p>
            <h3 className="font-semibold">{t("quotesSame")}</h3>
            <ul className="flex flex-col gap-2">
              {items.map(({ name, amounts }, index) => {
                const known = amounts.filter((amount) => amount !== null)
                return (
                  <li key={index} className="rounded-lg border p-3">
                    <p className="font-medium break-words">{name}</p>
                    {known.length === 1 && (
                      <p className="text-sm text-muted-foreground">{t("quotesOnly")}</p>
                    )}
                    <dl className="mt-1 flex flex-wrap gap-x-5 gap-y-1 text-sm">
                      {amounts.map(
                        (amount, place) =>
                          amount !== null && (
                            <div key={place} className="flex gap-1.5">
                              <dt className="max-w-32 truncate text-muted-foreground">
                                {nameOf(place)}
                              </dt>
                              <dd className="font-semibold tabular-nums">{formatRupees(amount)}</dd>
                            </div>
                          )
                      )}
                    </dl>
                  </li>
                )
              })}
            </ul>
            <p className="border-s-2 border-gain ps-3 text-lg leading-relaxed">
              <span className="block text-sm text-muted-foreground">{t("rightsSay")}</span>“{ask}”
            </p>
            {highest > lowest && (
              <PillButton
                onClick={() =>
                  startCase({
                    role: "shopkeeper",
                    topic: t("quotesTopic"),
                    offer: Math.round(highest),
                    target: Math.round(lowest),
                    facts: [ask],
                  })
                }
              >
                {t("billToCase")} <RiArrowRightLine />
              </PillButton>
            )}
          </div>
        )}
      </ToolCard>
    </ToolPage>
  )
}
