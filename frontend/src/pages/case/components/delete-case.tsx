import { useState } from "react"
import { RiDeleteBinLine } from "@remixicon/react"
import { useNavigate } from "react-router"

import { useLanguage } from "@/hooks/use-language"
import { cases } from "@/lib/cases"
import { paths } from "@/routes/paths"

const look =
  "flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50"

/** Removes a case after asking once more. */
export function DeleteCase({ id }: { id: string }) {
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [asking, setAsking] = useState(false)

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
      <button
        type="button"
        onClick={() => {
          void navigate(paths.cases, { replace: true })
          cases.remove(id)
        }}
        className={`${look} text-destructive hover:bg-destructive/10`}
      >
        {t("caseDeleteYes")}
      </button>
    </div>
  )
}
