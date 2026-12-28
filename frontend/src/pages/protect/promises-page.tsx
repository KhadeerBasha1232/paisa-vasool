import { ToolCard } from "@/components/tool-card"
import { ToolPage } from "@/components/tool-page"
import { useLanguage } from "@/hooks/use-language"
import { usePromises } from "@/lib/promises"
import { DepositTally } from "@/pages/protect/components/checks/deposit-tally"
import { PromiseCard } from "@/pages/protect/components/promise-card"
import { PromiseForm } from "@/pages/protect/components/promise-form"

/** Who said they would pay, how much and by when. */
export default function PromisesPage() {
  const { t } = useLanguage()
  const saved = usePromises()
  return (
    <ToolPage>
      <ToolCard
        character="friend"
        mood="annoyed"
        title={t("promisesTitle")}
        text={t("promisesText")}
      >
        <PromiseForm />
      </ToolCard>
      {saved.length === 0 ? (
        <p className="text-center text-muted-foreground">{t("promiseNone")}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {saved.map((promise) => (
            <PromiseCard key={promise.id} promise={promise} />
          ))}
        </ul>
      )}
      <DepositTally />
    </ToolPage>
  )
}
