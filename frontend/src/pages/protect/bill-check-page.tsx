import { useState } from "react"
import { RiArrowRightLine, RiCheckboxCircleLine, RiScales3Line } from "@remixicon/react"
import { Link } from "react-router"

import { PillLink } from "@/components/pill-link"
import { PhotoButton } from "@/components/photo-button"
import { PillButton } from "@/components/pill-button"
import { ToolCard } from "@/components/tool-card"
import { ToolPage } from "@/components/tool-page"
import { useLanguage } from "@/hooks/use-language"
import { usePhotoReader } from "@/hooks/use-photo-reader"
import { useStartCase } from "@/hooks/use-start-case"
import { toolsApi } from "@/lib/api/tools-api"
import { formatRupees } from "@/lib/format-rupees"
import { BillLines } from "@/pages/protect/components/bill-lines"
import { describeFinding, FindingCard } from "@/pages/protect/components/finding-card"
import ProofPage from "@/pages/protect/proof-page"
import { paths } from "@/routes/paths"
import type { CheckedBill } from "@/types/tools"

const MAX_FACTS = 5

/** Reads a bill and adds it up again. It says what to ask, never that someone cheated. */
export default function BillCheckPage() {
  const { t } = useLanguage()
  const [compare, setCompare] = useState(false)
  const startCase = useStartCase()
  const [bill, setBill] = useState<CheckedBill | null>(null)
  const { busy, send } = usePhotoReader(toolsApi.checkBill, setBill, "billNoLines")
  const findings = bill?.findings ?? []
  // The same mistake can show up in a line and in the total, so this is only an upper limit
  const inQuestion = Math.round(findings.reduce((sum, finding) => sum + finding.amount, 0))

  const takeToCase = () => {
    if (!bill?.total) return
    const total = Math.round(bill.total)
    startCase({
      role: "shopkeeper",
      topic: t("billTopic"),
      offer: total,
      target: Math.max(0, total - inQuestion),
      facts: findings.slice(0, MAX_FACTS).map((finding) => describeFinding(finding, t)),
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
        <PhotoButton
          label={busy ? t("billReading") : t(bill ? "billAgain" : "billCheckPhoto")}
          busy={busy}
          onPhoto={send}
          className="h-auto min-h-12 py-2 whitespace-normal"
        />
        {bill ? (
          <PillButton
            tone="light"
            disabled={busy}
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
        {bill && !busy && (
          <div role="status" className="flex w-full animate-rise-in flex-col gap-4">
            {findings.length === 0 ? (
              <div className="flex gap-3 rounded-xl bg-secondary p-5">
                <RiCheckboxCircleLine className="mt-0.5 size-7 shrink-0 text-gain" />
                <div className="min-w-0">
                  <h3 className="text-xl font-semibold">{t("billClean")}</h3>
                  <p className="mt-1 leading-relaxed">{t("billCleanText")}</p>
                </div>
              </div>
            ) : (
              <>
                <h3 className="heading text-2xl">
                  {t("billFindings", { count: findings.length })}
                  <span className="block font-sans text-base font-normal tracking-normal text-muted-foreground">
                    {t("billMayBe", { amount: formatRupees(inQuestion) })}
                  </span>
                </h3>
                <ul className="flex flex-col gap-3">
                  {findings.map((finding, index) => (
                    <FindingCard key={index} finding={finding} />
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
            <BillLines bill={bill} />
            {findings.length > 0 && bill.total && (
              <PillButton onClick={takeToCase}>
                {t("billToCase")} <RiArrowRightLine />
              </PillButton>
            )}
          </div>
        )}
      </ToolCard>
    </ToolPage>
  )
}
