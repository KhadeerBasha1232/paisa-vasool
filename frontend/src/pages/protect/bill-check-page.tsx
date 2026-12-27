import { useState } from "react"
import { RiArrowRightLine, RiCheckboxCircleLine, RiScales3Line } from "@remixicon/react"
import { Link } from "react-router"

import { ChoiceRow } from "@/components/choice-row"
import { PillButton } from "@/components/pill-button"
import { PillLink } from "@/components/pill-link"
import { ToolCard } from "@/components/tool-card"
import { ToolPage } from "@/components/tool-page"
import { UnderTheHood } from "@/components/under-the-hood"
import { useLanguage } from "@/hooks/use-language"
import { useStartCase } from "@/hooks/use-start-case"
import { disputed, type FindingChoice } from "@/lib/bill-review"
import { formatExact } from "@/lib/format-rupees"
import { toPaise, toRupees } from "@/lib/paise"
import { BillReader } from "@/pages/protect/components/bill-reader"
import { BillReview } from "@/pages/protect/components/bill-review"
import { describeFinding, FindingCard } from "@/pages/protect/components/finding-card"
import ProofPage from "@/pages/protect/proof-page"
import { paths } from "@/routes/paths"
import type { BillFinding, CheckedBill } from "@/types/tools"

const MAX_FACTS = 5
const MAX_FACT_LENGTH = 200
/** The same finding keeps its answer when the bill is checked again */
const keyOf = ({ kind, rows = [], amount }: BillFinding) => [kind, ...rows, amount].join(" ")

/** Reads a bill and adds it up again. It says what to ask, never that someone cheated. */
export default function BillCheckPage() {
  const { t } = useLanguage()
  const [compare, setCompare] = useState(false)
  const startCase = useStartCase()
  const [bill, setBill] = useState<CheckedBill | null>(null)
  const [picture, setPicture] = useState<Blob | null>(null)
  const [choices, setChoices] = useState<Record<string, FindingChoice | undefined>>({})
  const findings = bill?.findings ?? []
  const asking = findings.filter((finding) => choices[keyOf(finding)] === "ask")
  const amount = disputed(
    findings,
    findings.map((finding) => choices[keyOf(finding)])
  )
  const target = bill?.total ? toRupees(Math.max(0, toPaise(bill.total) - toPaise(amount))) : 0
  const options: { value: FindingChoice; text: string }[] = [
    { value: "ask", text: t("findAsk") },
    { value: "right", text: t("findRight") },
    { value: "unsure", text: t("notSure") },
  ]

  const takeToCase = () => {
    if (!bill?.total) return
    startCase({
      role: "shopkeeper",
      topic: t("billTopic"),
      // Practice uses whole rupees. The case keeps the exact bill for comparing later
      offer: Math.round(bill.total),
      target: Math.round(target),
      facts: asking
        .slice(0, MAX_FACTS)
        .map((finding) => describeFinding(finding, t).slice(0, MAX_FACT_LENGTH)),
      bill,
    })
  }

  if (compare && bill) return <ProofPage initial={bill} />

  return (
    <ToolPage>
      <ToolCard
        character="caterer"
        mood={findings.length ? "hurt" : "warm"}
        title={t("billCheckTitle")}
        text={t("billCheckText")}
        privacy={t("billPrivacy")}
      >
        <BillReader
          hasBill={bill !== null}
          onRead={(read, photo) => {
            setBill(read)
            setPicture(photo)
            setChoices({})
          }}
        />
        {bill ? (
          <PillButton
            tone="light"
            onClick={() => setCompare(true)}
            className="h-auto min-h-12 py-2"
          >
            {t("proofTitle")} <RiArrowRightLine />
          </PillButton>
        ) : (
          <PillLink to={paths.proof} tone="light" className="h-auto min-h-12 py-2">
            {t("proofTitle")} <RiArrowRightLine />
          </PillLink>
        )}
        {bill && (
          <div className="flex w-full min-w-0 animate-rise-in flex-col gap-5">
            <BillReview
              id="bill"
              bill={bill}
              picture={picture}
              marked={findings.flatMap(({ rows }) => rows ?? [])}
              onChange={setBill}
            />
            {findings.length === 0
              ? bill.items.length > 0 && (
                  <div className="flex gap-3 rounded-xl bg-secondary p-5" role="status">
                    <RiCheckboxCircleLine className="mt-0.5 size-7 shrink-0 text-gain" />
                    <div className="min-w-0">
                      <h3 className="text-xl font-semibold">{t("billClean")}</h3>
                      <p className="mt-1 leading-relaxed">{t("billCleanText")}</p>
                    </div>
                  </div>
                )
              : null}
            {findings.length > 0 && (
              <>
                <header>
                  <h3 className="heading text-2xl">
                    {t("billFindings", { count: findings.length })}
                  </h3>
                  <p className="mt-1 leading-relaxed text-muted-foreground">{t("billPick")}</p>
                </header>
                <ul className="flex flex-col gap-3">
                  {findings.map((finding) => (
                    <FindingCard key={keyOf(finding)} finding={finding}>
                      <ChoiceRow
                        label={describeFinding(finding, t)}
                        hideLabel
                        options={options}
                        value={choices[keyOf(finding)] ?? null}
                        onChange={(choice) =>
                          setChoices({ ...choices, [keyOf(finding)]: choice })
                        }
                      />
                    </FindingCard>
                  ))}
                </ul>
                {findings.some(({ kind }) => kind === "service") && (
                  <Link
                    to={paths.right("service")}
                    className="flex w-fit items-center gap-2 font-medium underline underline-offset-4"
                  >
                    <RiScales3Line className="size-5 text-saffron" /> {t("rightsFit")}
                  </Link>
                )}
              </>
            )}
            {amount > 0 && bill.total !== null && (
              <>
                <p role="status" className="text-lg leading-relaxed">
                  {t("billInCase", { amount: formatExact(amount), total: formatExact(target) })}
                </p>
                <PillButton className="h-auto min-h-12 self-start py-2" onClick={takeToCase}>
                  {t("billToCase")} <RiArrowRightLine />
                </PillButton>
              </>
            )}
            <UnderTheHood steps={bill.steps ?? []} />
          </div>
        )}
      </ToolCard>
    </ToolPage>
  )
}
