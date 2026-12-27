import { useState } from "react"
import { RiDeleteBinLine } from "@remixicon/react"
import { useNavigate } from "react-router"

import { useLanguage } from "@/hooks/use-language"
import { cases } from "@/lib/cases"
import { formatExact } from "@/lib/format-rupees"
import { outcomes, useOutcomes } from "@/lib/outcomes"
import { toRupees } from "@/lib/paise"
import { paths } from "@/routes/paths"

const look =
  "flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50"

/** Removes a case after asking once more. */
export function DeleteCase({ id }: { id: string }) {
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [asking, setAsking] = useState(false)
  const outcomeId = `case:${id}`
  const outcome = useOutcomes().entries.find((entry) => entry.id === outcomeId)
  const inJar = outcome?.paise ? formatExact(toRupees(outcome.paise)) : null

  const remove = (keepMoney: boolean) => {
    void navigate(paths.cases, { replace: true })
    if (keepMoney) outcomes.forget(outcomeId)
    else outcomes.remove(outcomeId)
    cases.remove(id)
  }

  if (!asking) {
    return (
      <button
        type="button"
        onClick={() => setAsking(true)}
        className={`${look} mx-auto text-muted-foreground hover:bg-secondary`}
      >
        <RiDeleteBinLine className="size-4.5" /> {t("caseDelete")}
      </button>
    )
  }
  return (
    <div role="alertdialog" className="mx-auto flex flex-wrap items-center justify-center gap-2">
      <p className="text-sm">{t("caseDeleteAsk")}</p>
      <button
        type="button"
        autoFocus
        onClick={() => setAsking(false)}
        className={`${look} hover:bg-secondary`}
      >
        {t("back")}
      </button>
      {inJar && (
        <button
          type="button"
          onClick={() => remove(true)}
          className={`${look} text-destructive hover:bg-destructive/10`}
        >
          {t("caseDeleteKeep", { amount: inJar })}
        </button>
      )}
      <button
        type="button"
        onClick={() => remove(false)}
        className={`${look} text-destructive hover:bg-destructive/10`}
      >
        {t(inJar ? "caseDeleteAll" : "caseDeleteYes")}
      </button>
    </div>
  )
}
