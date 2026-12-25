import { useEffect, useState } from "react"
import { RiTeamLine } from "@remixicon/react"

import { useLanguage } from "@/hooks/use-language"
import { toolsApi } from "@/lib/api/tools-api"
import { formatRupees } from "@/lib/format-rupees"

/** Real money kept by everyone who chose to add it. Hidden until enough people have. */
export function SharedTotal() {
  const { t } = useLanguage()
  const [total, setTotal] = useState<{ rupees: number; entries: number } | null>(null)

  useEffect(() => {
    let left = false
    toolsApi
      .sharedTotal()
      .then((found) => !left && setTotal(found))
      .catch(() => {})
    return () => {
      left = true
    }
  }, [])

  if (!total) return null
  return (
    <section className="flex animate-rise-in flex-col items-center gap-1 rounded-xl border bg-card p-6 text-center">
      <h2 className="flex items-center gap-2 font-medium">
        <RiTeamLine className="size-5 text-saffron" /> {t("togetherTitle")}
      </h2>
      <p className="heading text-5xl tabular-nums">{formatRupees(total.rupees)}</p>
      <p className="text-muted-foreground">{t("togetherText", { count: total.entries })}</p>
    </section>
  )
}
