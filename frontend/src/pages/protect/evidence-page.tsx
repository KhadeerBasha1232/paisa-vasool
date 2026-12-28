import { useState } from "react"
import { RiArrowRightLine, RiFileCopyLine } from "@remixicon/react"

import { PillButton } from "@/components/pill-button"
import { ToolCard } from "@/components/tool-card"
import { ToolPage } from "@/components/tool-page"
import { UnderTheHood } from "@/components/under-the-hood"
import { useCopy } from "@/hooks/use-copy"
import { useLanguage, type TextKey } from "@/hooks/use-language"
import { useStartCase } from "@/hooks/use-start-case"
import { addedUp } from "@/lib/bill-review"
import { addClaims, asksIn, tally, type Change } from "@/lib/evidence"
import { formatExact } from "@/lib/format-rupees"
import { newId } from "@/lib/new-id"
import { BillReader } from "@/pages/protect/components/bill-reader"
import { BillReview } from "@/pages/protect/components/bill-review"
import { ChangeList } from "@/pages/protect/components/change-list"
import { ShopAccount } from "@/pages/protect/components/checks/shop-account"
import { EvidenceReader } from "@/pages/protect/components/evidence-reader"
import type { WorkStep } from "@/types/steps"
import type { CheckedBill, Claim } from "@/types/tools"

interface Paper {
  bill: CheckedBill
  picture: Blob | null
}

const MAX_FACT_LENGTH = 200
const kindNames: Record<Claim["kind"], TextKey> = {
  owed: "kind_owed",
  offered: "kind_offered",
  accepted: "kind_accepted",
  refused: "kind_refused",
  promised: "kind_promised",
  paid: "kind_paid",
  unclear: "kind_unclear",
}

/** The printed total, or the rows added up when there is none */
const amountOf = (paper: Paper | null) =>
  paper && (paper.bill.total ?? (addedUp(paper.bill) || null))

/** The quote, what changed later and the final bill. The player decides what was agreed. */
export default function EvidencePage() {
  const { t } = useLanguage()
  const copy = useCopy()
  const startCase = useStartCase()
  const [quote, setQuote] = useState<Paper | null>(null)
  const [final, setFinal] = useState<Paper | null>(null)
  const [claims, setClaims] = useState<Claim[]>([])
  const [changes, setChanges] = useState<Change[]>([])
  const [steps, setSteps] = useState<WorkStep[]>([])

  const quoted = amountOf(quote)
  const billed = amountOf(final)
  const sums = quoted !== null && billed !== null ? tally(quoted, billed, changes) : null
  const inChanges = changes.map(({ claim }) => claim?.id)
  const answers = claims.filter(
    ({ id, kind }) =>
      ["accepted", "refused", "unclear"].includes(kind) && !inChanges.includes(id)
  )
  const money = sums && {
    quote: formatExact(quoted!),
    agreed: formatExact(sums.agreed),
    billed: formatExact(billed!),
    amount: formatExact(sums.pending),
  }
  const ask = money && t(sums.agreed > 0 ? "evAsk" : "evAskPlain", money)

  const addRead = (found: Claim[], work: WorkStep[]) => {
    const all = addClaims(claims, found, newId)
    const known = new Set(claims.map(({ id }) => id))
    const fresh = asksIn(all).filter(({ id }) => !known.has(id))
    setClaims(all)
    setChanges([
      ...changes,
      ...fresh.map((claim) => ({
        id: newId(),
        item: claim.item,
        amount: claim.amount,
        decision: null,
        claim,
      })),
    ])
    setSteps(work)
  }

  const paper = (
    place: number,
    title: TextKey,
    id: string,
    value: Paper | null,
    set: (paper: Paper) => void
  ) => (
    <section className="flex w-full min-w-0 flex-col gap-3 border-t pt-4 first:border-t-0 first:pt-0">
      <h2 className="text-xl font-semibold">
        {place}. {t(title)}
      </h2>
      <BillReader hasBill={value !== null} onRead={(bill, picture) => set({ bill, picture })} />
      {value && (
        <BillReview
          id={id}
          bill={value.bill}
          picture={value.picture}
          onChange={(bill) => set({ ...value, bill })}
        />
      )}
    </section>
  )

  return (
    <ToolPage>
      <ToolCard
        character="broker"
        mood={sums && sums.pending > 0 ? "hurt" : "warm"}
        title={t("evTitle")}
        text={t("evText")}
        privacy={t("billPrivacy")}
      >
        {paper(1, "evQuote", "quote", quote, setQuote)}

        <section className="flex w-full min-w-0 flex-col gap-3 border-t pt-4">
          <h2 className="text-xl font-semibold">2. {t("evChanges")}</h2>
          <EvidenceReader
            label="evSay"
            placeholder="evExample"
            onRead={(evidence) => addRead(evidence.claims, evidence.steps)}
          />
          {answers.length > 0 && (
            <div className="rounded-xl bg-secondary p-4">
              {answers.map(({ id, quote: words }) => (
                <p key={id} className="font-medium wrap-anywhere">
                  “{words}”
                </p>
              ))}
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {t("evSupport")}
              </p>
            </div>
          )}
          <ChangeList changes={changes} onChange={setChanges} />
        </section>

        {paper(3, "evFinal", "final", final, setFinal)}

        {sums && money && ask && (
          <section
            role="status"
            className="flex w-full animate-rise-in flex-col items-start gap-4 border-t pt-4"
          >
            <div>
              <p className="heading text-3xl leading-tight">
                {sums.pending > 0 ? t("evPending", money) : t("evMatches")}
              </p>
              <p className="mt-2 text-lg leading-relaxed">{t("evSum", money)}</p>
              {sums.undecided > 0 && (
                <p className="mt-1 text-sm text-[#b84a00]">
                  {t("evUndecided", { amount: formatExact(sums.undecided) })}
                </p>
              )}
            </div>
            {claims.length > 0 && (
              <div className="w-full">
                <h3 className="font-semibold">{t("evTimeline")}</h3>
                <ol className="mt-2 flex flex-col gap-2 border-s-2 ps-4">
                  <li>
                    {t("evQuote")} · {money.quote}
                  </li>
                  {claims.map(({ id, kind, quote: words }) => (
                    <li key={id} className="wrap-anywhere">
                      <span className="text-sm text-muted-foreground">{t(kindNames[kind])}</span>
                      <span className="block">“{words}”</span>
                    </li>
                  ))}
                  <li>
                    {t("evFinal")} · {money.billed}
                  </li>
                </ol>
              </div>
            )}
            {sums.pending > 0 && (
              <>
                <p className="border-s-2 border-gain ps-3 text-lg leading-relaxed">
                  <span className="block text-sm text-muted-foreground">{t("rightsSay")}</span>“
                  {ask}”
                </p>
                <div className="flex flex-wrap gap-3">
                  <PillButton tone="light" onClick={() => void copy(ask)}>
                    <RiFileCopyLine /> {t("copy")}
                  </PillButton>
                  <PillButton
                    onClick={() =>
                      startCase({
                        role: "shopkeeper",
                        topic: t("evTitle"),
                        offer: Math.round(billed!),
                        target: Math.round(sums.expected),
                        facts: [ask.slice(0, MAX_FACT_LENGTH)],
                        bill: final!.bill,
                      })
                    }
                  >
                    {t("billToCase")} <RiArrowRightLine />
                  </PillButton>
                </div>
              </>
            )}
          </section>
        )}
        {steps.length > 0 && <UnderTheHood steps={steps} />}
      </ToolCard>
      <ShopAccount />
    </ToolPage>
  )
}
