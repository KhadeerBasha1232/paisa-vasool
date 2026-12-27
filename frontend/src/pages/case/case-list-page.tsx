import { useState } from "react"
import { RiArrowRightLine, RiCheckboxCircleFill, RiEditLine } from "@remixicon/react"
import { Link, useNavigate } from "react-router"
import { toast } from "sonner"

import { BillPhoto } from "@/components/bill-photo"
import { Ornament } from "@/components/ornament"
import { PillLink } from "@/components/pill-link"
import { SpeakOrType } from "@/components/speak-or-type"
import { ToolCard } from "@/components/tool-card"
import { useLanguage } from "@/hooks/use-language"
import { useSaidWords } from "@/hooks/use-said-words"
import { ApiError } from "@/lib/api/api-error"
import { caseApi } from "@/lib/api/case-api"
import { cases, emptyDraft, isReady, useCases } from "@/lib/cases"
import { formatRupees } from "@/lib/format-rupees"
import { toolErrorKey } from "@/lib/tool-error"
import { paths } from "@/routes/paths"
import type { Bill } from "@/types/tools"

/** Where a real money problem starts: tell it once, or go back to an earlier one. */
export default function CaseListPage() {
  const { t, language } = useLanguage()
  const words = useSaidWords()
  const navigate = useNavigate()
  const saved = useCases()
  const current = saved.find(({ final }) => final === null)
  const [bill, setBill] = useState<Bill | null>(null)
  const [busy, setBusy] = useState(false)

  const open = (draft = emptyDraft) => {
    const id = cases.add({
      ...draft,
      offer: draft.offer ?? bill?.amount ?? null,
      role: draft === emptyDraft && bill?.role ? bill.role : draft.role,
    })
    void navigate(paths.case(id, "check"))
  }

  const tell = async (story: string | Blob) => {
    if (!story) return open()
    setBusy(true)
    try {
      const { role, topic, offer, target, facts, date } = await caseApi.understand(story, language)
      open({ role, topic, offer, target, facts, date })
    } catch (error) {
      const notMoney = error instanceof ApiError && error.status === 409
      toast.error(t(notMoney ? "caseNotMoney" : toolErrorKey(error, "notHeard")))
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-5 pt-4 pb-16 lg:px-8 lg:pt-10">
      <header className="flex animate-rise-in flex-col items-center gap-3 text-center">
        <Ornament className="text-white" />
        <h1 className="heading text-4xl sm:text-5xl">{t("caseTitle")}</h1>
        <p className="max-w-xl text-lg leading-relaxed text-balance">{t("caseText")}</p>
      </header>

      {current && (
        <PillLink
          to={paths.case(current.id)}
          className="mx-auto h-auto min-h-12 py-2 text-center wrap-anywhere"
        >
          {t("caseContinue")}
          {current.topic && ` · ${current.topic}`} <RiArrowRightLine />
        </PillLink>
      )}

      <ToolCard
          under
        character="own"
        mood="warm"
        title={t("caseTellTitle")}
        text={t("caseTellHint")}
        privacy={t("casePrivacy")}
      >
        <SpeakOrType
          label={t("caseNew")}
          placeholder={t("caseTellPlaceholder")}
          initial={words}
          submitText={t("caseTellButton")}
          busyText={busy ? t("caseReading") : null}
          allowEmpty={bill !== null}
          onSend={(story) => void tell(story)}
        >
          <BillPhoto onRead={setBill} />
        </SpeakOrType>
        <button
          type="button"
          onClick={() => open()}
          className="flex items-center gap-1.5 rounded-sm py-1 font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <RiEditLine className="size-5 text-saffron" /> {t("caseManual")}
        </button>
      </ToolCard>

      <section className="flex flex-col gap-4">
        <h2 className="heading text-3xl">{t("caseYours")}</h2>
        {saved.length === 0 && <p className="text-muted-foreground">{t("caseEmpty")}</p>}
        <ul className="flex flex-col gap-3">
          {saved.map((item) => (
            <li key={item.id}>
              <Link
                to={paths.case(item.id)}
                className="group flex items-center gap-4 rounded-xl border bg-card p-4 transition-colors outline-none hover:border-primary/25 focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-lg font-semibold">
                    {item.topic || t("caseTitle")}
                  </span>
                  <span className="text-muted-foreground tabular-nums">
                    {isReady(item)
                      ? `${formatRupees(item.offer)} → ${formatRupees(item.final ?? item.target)}`
                      : t("caseStepCheck")}
                  </span>
                </span>
                {item.final !== null && <RiCheckboxCircleFill className="size-6 text-gain" />}
                <RiArrowRightLine className="size-5 shrink-0 transition-transform group-hover:translate-x-1" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
