import { RiCheckLine } from "@remixicon/react"

import { ChoiceRow } from "@/components/choice-row"
import { PillButton } from "@/components/pill-button"
import { useCheckTexts } from "@/hooks/use-check-texts"
import { useLanguage } from "@/hooks/use-language"
import { formatExact } from "@/lib/format-rupees"
import type { LanguageCode } from "@/lib/languages"
import { groupTotal } from "@/lib/shop-checks"
import { AmountField } from "@/pages/protect/components/checks/amount-field"
import { CheckResult } from "@/pages/protect/components/checks/check-result"
import { CountField } from "@/pages/protect/components/checks/count-field"
import { MoneyCheck } from "@/pages/protect/components/checks/money-check"
import { SayLine } from "@/pages/protect/components/checks/say-line"
import type { GroupFareState } from "@/pages/protect/hooks/use-group-fare"

export interface GroupFareProps {
  group: GroupFareState
  language: LanguageCode
  /** The number of people changed, so any bargain so far no longer fits */
  onPeople: () => void
  onConfirm: (total: number) => void
  /** Set when a highest price was added after the price was already clear */
  canAsk: boolean
}

/** Asks what a price is for before anyone bargains on it. */
export function GroupFare({
  group,
  language: theirs,
  onPeople,
  onConfirm,
  canAsk,
}: GroupFareProps) {
  const { t } = useLanguage()
  const c = useCheckTexts()
  const { people, review, total } = group
  const setPeople = (count: number | null) => {
    group.setPeople(count)
    onPeople()
  }
  const sum = (basis: "each" | "total") => {
    const amount = review?.amount ?? 0
    return c(basis === "each" ? "groupEach" : "groupAll", {
      amount: formatExact(amount),
      count: people ?? 0,
      total: formatExact(groupTotal(amount, people ?? 0, basis)),
    })
  }
  const [before, after] =
    review?.words && review.said.includes(review.words)
      ? [
          review.said.slice(0, review.said.indexOf(review.words)),
          review.said.slice(review.said.indexOf(review.words) + review.words.length),
        ]
      : [review?.said ?? "", ""]
  const meant =
    review?.amount && review.basis && people
      ? groupTotal(review.amount, people, review.basis)
      : null

  return (
    <MoneyCheck
      name="group"
      title="groupTitle"
      text="groupText"
      onExample={() => {
        setPeople(4)
        group.open({ amount: 300 })
      }}
    >
      <CountField label={c("groupPeople")} value={group.typed} max={50} onChange={setPeople} />
      {people && (
        <>
          <p className="leading-relaxed">{c("groupOn", { count: people })}</p>
          {!review && (
            <PillButton
              type="button"
              tone="light"
              className="min-h-10 text-sm"
              onClick={() => group.open()}
            >
              {c("groupType")}
            </PillButton>
          )}
        </>
      )}
      {people && review && (
        <div className="flex w-full flex-col items-start gap-4 rounded-xl border border-saffron/40 bg-[#fff6ec] p-4">
          {review.said && (
            <p className="text-lg break-words">
              <span className="block text-sm text-muted-foreground">{c("groupHeard")}</span>“
              {before}
              {after || before !== review.said ? (
                <mark className="rounded bg-saffron/30 px-0.5">{review.words}</mark>
              ) : null}
              {after}”
            </p>
          )}
          <AmountField
            label={c("groupAmount")}
            value={review.amount}
            onChange={(amount) => group.change({ amount, basis: null })}
          />
          {review.amount ? (
            <ChoiceRow
              label={c("groupWhich")}
              options={[
                { value: "each", text: sum("each") },
                { value: "total", text: sum("total") },
                { value: "unclear", text: c("groupUnclear") },
              ]}
              value={review.basis ?? "unclear"}
              onChange={(basis) => group.change({ basis: basis === "unclear" ? null : basis })}
            />
          ) : null}
          {review.extra && (
            <>
              <p className="font-medium text-[#b84a00]">{c("groupExtra")}</p>
              <SayLine line="how_much" language={theirs} />
              <PillButton
                type="button"
                tone="light"
                className="min-h-10 text-sm"
                onClick={() => group.change({ extra: false })}
              >
                {c("groupNoExtra")}
              </PillButton>
            </>
          )}
          {review.amount && !review.basis ? (
            <div className="flex w-full flex-col gap-2">
              <p className="font-medium">{c("groupAsk")}</p>
              <SayLine line="each_or_all" language={theirs} />
            </div>
          ) : null}
          {meant !== null && !review.extra && (
            <PillButton
              type="button"
              className="h-auto min-h-11 py-2"
              onClick={() => {
                group.confirm(meant)
                onConfirm(meant)
              }}
            >
              <RiCheckLine /> {c("groupConfirm", { total: formatExact(meant) })}
            </PillButton>
          )}
        </div>
      )}
      {people && total !== null && (
        <CheckResult
          title={c("groupDone", { total: formatExact(total), count: people })}
          tone="good"
        >
          {canAsk && Number.isInteger(total) && (
            <PillButton
              type="button"
              tone="light"
              className="min-h-10 self-start text-sm"
              onClick={() => onConfirm(total)}
            >
              {t("bargFind")}
            </PillButton>
          )}
        </CheckResult>
      )}
      {people && (
        <button
          type="button"
          onClick={() => setPeople(null)}
          className="rounded-sm text-sm underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {t("remove")}
        </button>
      )}
    </MoneyCheck>
  )
}
