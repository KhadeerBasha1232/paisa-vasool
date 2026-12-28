import { useState } from "react"
import { RiArrowRightLine } from "@remixicon/react"

import { ChoiceRow } from "@/components/choice-row"
import { PillButton } from "@/components/pill-button"
import { SpokenSummary } from "@/components/spoken-summary"
import { ToolCard } from "@/components/tool-card"
import { ToolPage } from "@/components/tool-page"
import { useLanguage } from "@/hooks/use-language"
import { useStartCase } from "@/hooks/use-start-case"
import { toolsApi } from "@/lib/api/tools-api"
import { compareQuotes } from "@/lib/compare-quotes"
import { formatExact } from "@/lib/format-rupees"
import { newId } from "@/lib/new-id"
import {
  bestQuote,
  costOf,
  missingIn,
  newQuote,
  type Missing,
  type Priority,
  type QuoteCard,
} from "@/lib/quote-choice"
import { BillReader } from "@/pages/protect/components/bill-reader"
import { NameMatcher } from "@/pages/protect/components/name-matcher"
import { partNames, QuoteForm } from "@/pages/protect/components/quote-form"
import { QuoteItems } from "@/pages/protect/components/quote-items"

const MAX_QUOTES = 3

/** Puts two or three quotes side by side. What matters most is the player's choice. */
export default function QuotesPage() {
  const { t } = useLanguage()
  const startCase = useStartCase()
  const [quotes, setQuotes] = useState<QuoteCard[]>([])
  const [priority, setPriority] = useState<Priority | null>(null)
  const costs = quotes.map(costOf)
  const nameOf = (place: number) =>
    quotes[place].bill.seller || t("quotesShop", { count: place + 1 })
  const items = compareQuotes(
    quotes.map(({ bill }) => bill),
    quotes.map(({ same }) => same)
  )
  const change = (next: QuoteCard) =>
    setQuotes(quotes.map((quote) => (quote.id === next.id ? next : quote)))

  const question = (place: number, missing: Missing) => {
    const name = nameOf(place)
    if (missing === "warranty") return t("qAskWarranty", { name })
    if (missing === "days") return t("qAskDays", { name })
    return t("qAskPart", { name, part: t(partNames[missing]) })
  }
  const questions = quotes.flatMap((quote, place) =>
    missingIn(quote, priority).map((missing) => question(place, missing))
  )
  const best = priority && quotes.length > 1 ? bestQuote(quotes, priority) : null
  // Only full costs are compared, because a missing part can turn the order around
  const amounts = costs.map(({ amount }) => amount ?? 0)
  const isFair = quotes.length > 1 && costs.every(({ complete }) => complete)
  const lowest = Math.min(...amounts)
  const highest = Math.max(...amounts)
  const ask = t("quotesAsk", { amount: formatExact(lowest) })

  return (
    <ToolPage>
      <ToolCard
        character="repair"
        mood={best !== null ? "happy" : "warm"}
        title={t("quotesTitle")}
        text={t("quotesText")}
        privacy={t("billPrivacy")}
      >
        {quotes.length < MAX_QUOTES && (
          <BillReader
            key={quotes.length}
            label="quotesAdd"
            hasBill={false}
            read={toolsApi.checkQuote}
            onRead={(bill) => setQuotes([...quotes, newQuote(newId(), bill)])}
          />
        )}
        {quotes.length > 0 && (
          <ul className="flex w-full flex-col gap-3">
            {quotes.map((quote, place) => (
              <QuoteForm
                key={quote.id}
                quote={quote}
                name={nameOf(place)}
                onChange={change}
                onRemove={() =>
                  // Matched names point at the first quote, so they go when the list changes
                  setQuotes(
                    quotes
                      .filter(({ id }) => id !== quote.id)
                      .map((one) => (place === 0 ? { ...one, same: {} } : one))
                  )
                }
              />
            ))}
          </ul>
        )}
        {quotes.length === 1 && <p className="text-muted-foreground">{t("quotesNeed")}</p>}
        {quotes.length > 1 && (
          <div className="flex w-full animate-rise-in flex-col gap-5">
            <ChoiceRow
              label={t("qPriority")}
              options={[
                { value: "low", text: t("qLow") },
                { value: "long", text: t("qLong") },
                { value: "fast", text: t("qFast") },
              ]}
              value={priority}
              onChange={setPriority}
            />
            {questions.length > 0 && (
              <section className="rounded-xl border border-saffron/40 bg-[#fff6ec] p-4">
                <h3 className="font-semibold">{t("qAskFirst")}</h3>
                <ul className="mt-2 flex list-disc flex-col gap-1.5 ps-5 leading-relaxed">
                  {questions.map((text) => (
                    <li key={text} className="break-words">
                      {text}
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {priority && (
              <p role="status" className="heading text-2xl leading-tight">
                {best === null ? t("qNoBest") : t("qBest", { name: nameOf(best) })}
              </p>
            )}
            {isFair && (
              <p className="text-lg leading-relaxed">
                {t("quotesGap", { amount: formatExact(highest - lowest) })}
              </p>
            )}
            {quotes.slice(1).map((quote) => (
              <NameMatcher
                key={quote.id}
                first={quotes[0].bill}
                last={quote.bill}
                same={quote.same}
                onChange={(same) => change({ ...quote, same })}
              />
            ))}
            {priority && (
              <SpokenSummary
                about={{
                  kind: "quotes",
                  priority,
                  best: best === null ? null : best + 1,
                  cost: best === null ? null : costs[best].amount,
                  warranty_months: best === null ? null : quotes[best].terms.warranty_months,
                  days: best === null ? null : quotes[best].days,
                  gap: isFair ? highest - lowest : null,
                  lowest: isFair ? lowest : null,
                  ask: quotes
                    .map((quote, place) => ({
                      place: place + 1,
                      parts: missingIn(quote, priority),
                    }))
                    .filter(({ parts }) => parts.length > 0),
                }}
              />
            )}
            {items.length > 0 && <QuoteItems items={items} nameOf={nameOf} />}
            {isFair && highest > lowest && (
              <>
                <p className="border-s-2 border-gain ps-3 text-lg leading-relaxed">
                  <span className="block text-sm text-muted-foreground">{t("rightsSay")}</span>“
                  {ask}”
                </p>
                <PillButton
                  className="self-start"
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
              </>
            )}
          </div>
        )}
      </ToolCard>
    </ToolPage>
  )
}
