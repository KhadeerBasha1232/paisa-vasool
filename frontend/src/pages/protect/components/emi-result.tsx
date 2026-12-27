import { RiArrowRightLine } from "@remixicon/react"

import { PillButton } from "@/components/pill-button"
import { useLanguage } from "@/hooks/use-language"
import { useStartCase } from "@/hooks/use-start-case"
import { emiCost } from "@/lib/emi"
import { formatRupees } from "@/lib/format-rupees"
import type { EmiFigures } from "@/types/tools"

/** The smallest gap that My Case can work with */
const MIN_EXTRA = 4

/** What an offer really costs, and what to ask before saying yes. */
export function EmiResult({ figures }: { figures: EmiFigures }) {
  const { t } = useLanguage()
  const startCase = useStartCase()
  const cost = emiCost(figures)
  if (!cost || !figures.price || !figures.monthly || !figures.months) return null

  const { total, extra, rate, waitMonths } = cost
  const { price, monthly, months, fee, down } = figures
  // Not said is not the same as nothing to pay
  const unknown = [fee === null && t("emiFee"), down === null && t("emiDown")].filter(Boolean)
  const costsMore = extra >= MIN_EXTRA
  const questions = [
    t("emiAskCash"),
    fee ? t("emiAskFee", { amount: formatRupees(fee) }) : null,
    t("emiAskTotal"),
    t("emiAskClose"),
  ].filter((question) => question !== null)

  return (
    <div role="status" className="flex w-full animate-rise-in flex-col gap-5">
      {unknown.length > 0 && (
        <p className="rounded-xl border border-saffron/40 bg-[#fff6ec] p-4 leading-relaxed">
          {t("emiUnknown", { names: unknown.join(", ") })}
        </p>
      )}
      {costsMore ? (
        <section className="rounded-xl bg-primary p-5 text-primary-foreground sm:p-6">
          <p className="heading text-5xl tabular-nums">{formatRupees(extra)}</p>
          <p className="mt-1 text-lg text-[#ffb266]">{t("emiExtra")}</p>
          <div
            className="mt-4 flex h-3 overflow-hidden rounded-full bg-white/20"
            aria-hidden="true"
          >
            <span className="bg-white/70" style={{ width: `${(price / total) * 100}%` }} />
            <span className="flex-1 bg-saffron" />
          </div>
          <dl className="mt-4 flex flex-col gap-2">
            <div className="flex items-baseline justify-between gap-4">
              <dt className="min-w-0 opacity-85">{t("emiTotal")}</dt>
              <dd className="text-xl font-semibold tabular-nums">{formatRupees(total)}</dd>
            </div>
            {rate !== null && (
              <div className="flex items-baseline justify-between gap-4">
                <dt className="min-w-0 opacity-85">{t("emiRate")}</dt>
                <dd className="text-xl font-semibold tabular-nums">
                  {rate.toFixed(rate < 10 ? 1 : 0)}%
                </dd>
              </div>
            )}
          </dl>
        </section>
      ) : (
        <p className="border-s-2 border-gain ps-3 text-lg leading-relaxed">
          {t("emiNone", { amount: formatRupees(total) })}
        </p>
      )}
      {costsMore && waitMonths > 1 && waitMonths < months && (
        <p className="text-lg leading-relaxed">
          {t("emiWait", { amount: formatRupees(monthly), count: waitMonths })}
        </p>
      )}
      <section className="rounded-xl bg-[#fff8f0] p-4">
        <h2 className="font-semibold">{t("offerAskTitle")}</h2>
        <ul className="mt-2 flex list-disc flex-col gap-1.5 ps-5 leading-relaxed">
          {questions.map((question) => (
            <li key={question}>{question}</li>
          ))}
        </ul>
      </section>
      <p className="text-sm text-muted-foreground">{t("emiNote")}</p>
      {costsMore && (
        <PillButton
          className="h-auto min-h-12 py-2 whitespace-normal"
          onClick={() =>
            startCase({
              role: "shopkeeper",
              topic: t("emiTopic"),
              offer: total,
              target: price,
              facts: [t("emiFact", { amount: formatRupees(price) })],
            })
          }
        >
          {t("billToCase")} <RiArrowRightLine />
        </PillButton>
      )}
    </div>
  )
}
