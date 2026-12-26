import { useState } from "react"
import { RiPlayCircleLine, RiRestartLine } from "@remixicon/react"
import { PillButton } from "@/components/pill-button"
import { PillLink } from "@/components/pill-link"
import { ToolPage } from "@/components/tool-page"
import { ToolCard } from "@/components/tool-card"
import { useLanguage } from "@/hooks/use-language"
import { AddToJar } from "@/pages/protect/components/add-to-jar"
import { BillUpload } from "@/pages/protect/components/bill-upload"
import { SavingsReceipt } from "@/pages/protect/components/savings-receipt"
import { paths } from "@/routes/paths"
import type { CheckedBill } from "@/types/tools"

export default function ProofPage({ initial = null }: { initial?: CheckedBill | null }) {
  const { t } = useLanguage()
  const [first, setFirst] = useState<CheckedBill | null>(initial)
  const [last, setLast] = useState<CheckedBill | null>(null)
  const [confirmed, confirm] = useState(false)
  const [added, setAdded] = useState(false)
  const button = "h-auto min-h-12 py-2"
  const ready = first && last && first.total !== null && last.total !== null

  const startAgain = () => {
    setFirst(null)
    setLast(null)
    confirm(false)
    setAdded(false)
  }

  return (
    <ToolPage>
      <ToolCard character="repair" mood="warm" title={t("proofTitle")} text={t("proofText")}>
        <PillLink to={paths.demo} tone="light" className={button}>
          <RiPlayCircleLine />
          {t("proofTry")}
        </PillLink>
        <p className="text-sm leading-relaxed text-muted-foreground">{t("billPrivacy")}</p>
        {/* A saving in the jar is settled. Changing its totals would count it a second time */}
        <fieldset disabled={added} className="contents">
          <BillUpload
            label={t("proofFirst")}
            bill={first}
            onChange={(bill) => {
              confirm(false)
              setFirst(bill)
            }}
          />
          <BillUpload
            label={t("proofLast")}
            bill={last}
            onChange={(bill) => {
              confirm(false)
              setLast(bill)
            }}
          />
        </fieldset>
        {first && last && (
          <>
            {!confirmed && <p>{t("proofCheck")}</p>}
            {confirmed && ready ? (
              <>
                <SavingsReceipt first={first} last={last} />
                <AddToJar
                  key={`${first.total}-${last.total}`}
                  before={first.total ?? 0}
                  after={last.total ?? 0}
                  onAdded={() => setAdded(true)}
                />
                {added && (
                  <PillButton tone="light" className={button} onClick={startAgain}>
                    <RiRestartLine /> {t("billAgain")}
                  </PillButton>
                )}
              </>
            ) : (
              <PillButton className={button} disabled={!ready} onClick={() => confirm(true)}>
                {t("proofCompare")}
              </PillButton>
            )}
          </>
        )}
      </ToolCard>
    </ToolPage>
  )
}
