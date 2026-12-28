import { useState } from "react"
import { RiArrowLeftLine, RiPlayCircleLine } from "@remixicon/react"
import { useSearchParams } from "react-router"

import { ChoiceRow } from "@/components/choice-row"
import { ExactInput } from "@/components/exact-input"
import { PillButton } from "@/components/pill-button"
import { PillLink } from "@/components/pill-link"
import { ToolCard } from "@/components/tool-card"
import { ToolPage } from "@/components/tool-page"
import { Label } from "@/components/ui/label"
import { useLanguage } from "@/hooks/use-language"
import { coverChange, type Cover } from "@/lib/account-checks"
import { comparableSaving, type SameNames, type Scope } from "@/lib/bill-comparison"
import { isComplete } from "@/lib/bill-review"
import { cases, useCases } from "@/lib/cases"
import { newId } from "@/lib/new-id"
import { toPaise, toRupees } from "@/lib/paise"
import { AddToJar } from "@/pages/protect/components/add-to-jar"
import { BillUpload } from "@/pages/protect/components/bill-upload"
import { CoverCheck } from "@/pages/protect/components/checks/cover-check"
import { NameMatcher } from "@/pages/protect/components/name-matcher"
import { SavingsReceipt } from "@/pages/protect/components/savings-receipt"
import { paths } from "@/routes/paths"
import type { CheckedBill } from "@/types/tools"

/** Two bills for one job, and exactly what changed between them. */
export default function ProofPage({ initial = null }: { initial?: CheckedBill | null }) {
  const { t } = useLanguage()
  const [search] = useSearchParams()
  const caseId = search.get("case")
  const moneyCase = useCases().find((item) => item.id === caseId)
  const [entryId] = useState(() => `bill:${newId()}`)
  const [first, setFirst] = useState<CheckedBill | null>(initial ?? moneyCase?.bill ?? null)
  const [last, setLast] = useState<CheckedBill | null>(null)
  const [confirmed, confirm] = useState(false)
  const [scope, setScope] = useState<Scope | null>(null)
  const [dropped, setDropped] = useState<number | null>(null)
  const [same, setSame] = useState<SameNames>({})
  const button = "h-auto min-h-12 py-2"
  const ready = first && last && isComplete(first) && isComplete(last)
  const raw =
    first && last ? toRupees(toPaise(first.total ?? 0) - toPaise(last.total ?? 0)) : 0
  const [cover, setCover] = useState<Cover>({ before: null, after: null, same: null })
  const hasCover = Object.values(cover).some((value) => value !== null)
  // Cheaper work with a shorter warranty isn't the same work, so it waits outside the jar
  const isHeld = hasCover && !["same", "more"].includes(coverChange(cover).state)
  const saved = isHeld ? null : comparableSaving(raw, scope, dropped)

  /** A changed bill needs a new yes, and what was said about the work may no longer fit */
  const change = (set: (bill: CheckedBill | null) => void) => (bill: CheckedBill | null) => {
    confirm(false)
    set(bill)
  }

  return (
    <ToolPage>
      <ToolCard character="repair" mood="warm" title={t("proofTitle")} text={t("proofText")}>
        {moneyCase ? (
          <PillLink to={paths.case(moneyCase.id)} tone="light" className={button}>
            <RiArrowLeftLine />
            {moneyCase.topic || t("caseTitle")}
          </PillLink>
        ) : (
          <PillLink to={paths.demo} tone="light" className={button}>
            <RiPlayCircleLine />
            {t("proofTry")}
          </PillLink>
        )}
        <p className="text-sm leading-relaxed text-muted-foreground">{t("billPrivacy")}</p>
        <BillUpload id="first" label={t("proofFirst")} bill={first} onChange={change(setFirst)} />
        <BillUpload id="last" label={t("proofLast")} bill={last} onChange={change(setLast)} />
        {first && last && !(confirmed && ready) && (
          <>
            <p>{t("proofCheck")}</p>
            <PillButton className={button} disabled={!ready} onClick={() => confirm(true)}>
              {t("proofCompare")}
            </PillButton>
          </>
        )}
        {first && last && confirmed && ready && (
          <>
            <NameMatcher first={first} last={last} same={same} onChange={setSame} />
            <ChoiceRow
              label={t("scopeAsk")}
              options={[
                { value: "same", text: t("scopeSame") },
                { value: "dropped", text: t("scopeDropped") },
                { value: "unsure", text: t("notSure") },
              ]}
              value={scope}
              onChange={setScope}
            />
            {scope === "dropped" && (
              <div className="flex w-full flex-col gap-2">
                <Label htmlFor="dropped-work" className="leading-relaxed">
                  {t("scopeValue")}
                </Label>
                <ExactInput id="dropped-work" value={dropped} onChange={setDropped} />
              </div>
            )}
            <SavingsReceipt
              first={first}
              last={last}
              same={same}
              comparable={saved}
              isPending={saved === null}
            />
            {saved !== null && (
              <AddToJar
                id={moneyCase ? `case:${moneyCase.id}` : entryId}
                label={moneyCase?.topic || first.seller || t("proofTitle")}
                before={first.total ?? 0}
                after={last.total ?? 0}
                saved={saved}
                canClose={moneyCase !== undefined}
                onSaved={() => {
                  if (moneyCase) cases.update(moneyCase.id, { final: Math.round(last.total ?? 0) })
                }}
              />
            )}
          </>
        )}
      </ToolCard>
      <CoverCheck
        cover={cover}
        onChange={setCover}
        prices={confirmed && ready ? [first.total ?? 0, last.total ?? 0] : null}
      />
    </ToolPage>
  )
}
