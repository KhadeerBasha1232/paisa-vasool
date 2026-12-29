import { useState, type FormEvent } from "react"
import { RiAddLine, RiArrowRightLine, RiCloseLine, RiLoader4Line } from "@remixicon/react"
import { useNavigate } from "react-router"
import { toast } from "sonner"

import { PillButton } from "@/components/pill-button"
import { RolePicker } from "@/components/role-picker"
import { RupeeInput } from "@/components/rupee-input"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useLanguage } from "@/hooks/use-language"
import { caseApi } from "@/lib/api/case-api"
import { cases, isReady } from "@/lib/cases"
import { toolErrorKey } from "@/lib/tool-error"
import { paths } from "@/routes/paths"
import type { CaseDraft, MoneyCase } from "@/types/case"

const MAX_FACTS = 5
const MAX_FACT_LENGTH = 200

/** The player corrects what was understood. Their amounts decide everything after this. */
export function CheckStep({ item }: { item: MoneyCase }) {
  const { t, language } = useLanguage()
  const navigate = useNavigate()
  const [draft, setDraft] = useState<CaseDraft>(() => ({
    role: item.role,
    topic: item.topic,
    offer: item.offer,
    target: item.target,
    facts: item.facts.length ? item.facts : [""],
    date: item.date,
  }))
  const [failed, setFailed] = useState(false)
  const [busy, setBusy] = useState(false)
  const change = (part: Partial<CaseDraft>) => setDraft((current) => ({ ...current, ...part }))

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const facts = draft.facts.map((fact) => fact.trim()).filter(Boolean)
    const checked = { ...item, ...draft, topic: draft.topic.trim(), facts }
    if (!isReady(checked)) {
      setFailed(true)
      return
    }
    setFailed(false)
    const { role, topic, offer, target, date } = checked
    const changed = { role, topic, offer, target, facts, date }
    const same = JSON.stringify([role, topic, offer, target, facts])
    const before = JSON.stringify([item.role, item.topic, item.offer, item.target, item.facts])
    if (item.plan && same === before) {
      cases.update(item.id, { date })
      void navigate(paths.case(item.id, "plan"))
      return
    }
    // Saved first, so nothing is lost if the plan can't be made
    const revision = cases.revise(item.id, { ...changed, plan: null, rights: undefined })
    // The amounts may be changed again, from another tab for example, while the plan is written
    const isCurrent = () => cases.get(item.id)?.revision === revision
    setBusy(true)
    try {
      const plan = await caseApi.plan({ language, role, topic, offer, target, facts })
      if (!isCurrent()) return
      cases.update(item.id, { plan })
      void navigate(paths.case(item.id, "plan"))
    } catch (error) {
      if (isCurrent()) toast.error(t(toolErrorKey(error, "caseAmountError")))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form
      onSubmit={(event) => void submit(event)}
      className="flex animate-rise-in flex-col gap-5 rounded-xl border bg-card p-5 sm:p-7"
    >
      <header>
        <h2 className="heading text-3xl">{t("checkFactsTitle")}</h2>
        <p className="mt-1.5 leading-relaxed text-muted-foreground">{t("checkFactsText")}</p>
      </header>
      <RolePicker role={draft.role} onChange={(role) => change({ role })} />
      <div className="flex flex-col gap-2">
        <Label htmlFor="case-topic">{t("caseTopic")}</Label>
        <Input
          id="case-topic"
          value={draft.topic}
          maxLength={100}
          placeholder={t("caseTopicExample")}
          autoComplete="off"
          className="h-11 text-base"
          onChange={(event) => change({ topic: event.target.value })}
        />
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="case-offer">{t("ownOffer")}</Label>
          <RupeeInput id="case-offer" value={draft.offer} onChange={(offer) => change({ offer })} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="case-target">{t("ownTarget")}</Label>
          <RupeeInput
            id="case-target"
            value={draft.target}
            onChange={(target) => change({ target })}
          />
        </div>
      </div>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium">{t("caseFacts")}</legend>
        {draft.facts.map((fact, index) => (
          <div key={index} className="flex gap-2">
            <Input
              aria-label={`${t("caseFacts")} ${index + 1}`}
              value={fact}
              maxLength={MAX_FACT_LENGTH}
              placeholder={t("caseFactExample")}
              autoComplete="off"
              className="h-11 text-base"
              onChange={(event) =>
                change({
                  facts: draft.facts.map((old, place) =>
                    place === index ? event.target.value : old
                  ),
                })
              }
            />
            <button
              type="button"
              aria-label={`${t("remove")} ${index + 1}`}
              onClick={() => change({ facts: draft.facts.filter((_, place) => place !== index) })}
              className="grid size-11 shrink-0 place-items-center rounded-full transition-colors outline-none hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <RiCloseLine className="size-5" />
            </button>
          </div>
        ))}
        {draft.facts.length < MAX_FACTS && (
          <button
            type="button"
            onClick={() => change({ facts: [...draft.facts, ""] })}
            className="flex w-fit items-center gap-1.5 rounded-sm py-1.5 font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <RiAddLine className="size-5 text-saffron" /> {t("caseAddFact")}
          </button>
        )}
      </fieldset>
      <div className="flex flex-col gap-2">
        <Label htmlFor="case-date">{t("caseDate")}</Label>
        <Input
          id="case-date"
          type="date"
          value={draft.date ?? ""}
          className="h-11 w-full text-base sm:w-56"
          onChange={(event) => change({ date: event.target.value || null })}
        />
      </div>
      {failed && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {t("caseAmountError")}
        </p>
      )}
      <PillButton type="submit" disabled={busy} className="min-h-13 text-lg">
        {busy ? (
          <>
            <RiLoader4Line className="animate-spin" /> {t("casePlanning")}
          </>
        ) : (
          <>
            {t("caseMakePlan")} <RiArrowRightLine />
          </>
        )}
      </PillButton>
    </form>
  )
}
