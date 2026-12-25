import { useEffect } from "react"
import { RiShieldCheckLine, RiTimeLine } from "@remixicon/react"
import { useLocation, useNavigate } from "react-router"

import { Ornament } from "@/components/ornament"
import { ToolCard } from "@/components/tool-card"
import { useDrillResult } from "@/hooks/use-drill-result"
import { useLanguage } from "@/hooks/use-language"
import { drill, useSentDrills } from "@/lib/drill"
import { cn } from "@/lib/utils"
import { DrillForm } from "@/pages/family/components/drill-form"

/** Practice scam calls for people at home, and the results they chose to send back. */
export default function FamilyPage() {
  const { t } = useLanguage()
  const sent = useSentDrills()
  const describe = useDrillResult()
  const { hash, pathname } = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    if (!hash) return
    drill.addResult(hash)
    void navigate(pathname, { replace: true })
  }, [hash, navigate, pathname])

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-5 pt-4 pb-16 lg:px-8 lg:pt-10">
      <header className="flex animate-rise-in flex-col items-center gap-3 text-center">
        <Ornament className="text-white" />
        <h1 className="heading text-4xl sm:text-5xl">{t("familyTitle")}</h1>
      </header>
      <ToolCard
          under
        character="partner"
        mood="happy"
        title={t("familyTitle")}
        text={t("familyText")}
        privacy={t("familyPrivacy")}
      >
        <DrillForm />
      </ToolCard>
      <section className="flex flex-col gap-3">
        <h2 className="heading text-3xl">{t("familySent")}</h2>
        {sent.length === 0 && <p className="text-muted-foreground">{t("familyNone")}</p>}
        <ul className="flex flex-col gap-3">
          {sent.map(({ id, name, result }) => {
            const safe = result?.outcome === "hung_up"
            const Icon = result ? RiShieldCheckLine : RiTimeLine
            return (
              <li key={id} className="flex items-center gap-3 rounded-xl border bg-card p-4">
                <Icon
                  className={cn("size-6 shrink-0 text-muted-foreground", safe && "text-gain")}
                />
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{name || "–"}</span>
                  <span className="text-sm text-muted-foreground">
                    {result ? describe(result) : t("familyWaiting")}
                  </span>
                </span>
              </li>
            )
          })}
        </ul>
      </section>
    </main>
  )
}
