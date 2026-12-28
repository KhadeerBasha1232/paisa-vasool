import { useState } from "react"
import { useLocation } from "react-router"
import { toast } from "sonner"

import { PillButton } from "@/components/pill-button"
import { RightsCard } from "@/components/rights-card"
import { SpeakOrType } from "@/components/speak-or-type"
import { ToolCard } from "@/components/tool-card"
import { ToolPage } from "@/components/tool-page"
import { useContent } from "@/hooks/use-content"
import { useLanguage } from "@/hooks/use-language"
import { useSaidWords } from "@/hooks/use-said-words"
import { toolsApi } from "@/lib/api/tools-api"
import { isRightsCard, rightsCards, type RightsCardId, type RightsCardText } from "@/lib/rights"
import { toolErrorKey } from "@/lib/tool-error"

/** Written answers with official sources. The model only finds the right card. */
export default function RightsPage() {
  const { t, language } = useLanguage()
  const words = useSaidWords()
  const texts = useContent<Record<RightsCardId, RightsCardText>>("rights")
  const linked = decodeURIComponent(useLocation().hash.slice(1))
  const [found, setFound] = useState<RightsCardId[] | null>(null)
  const [busy, setBusy] = useState(false)

  const find = async (question: string | Blob) => {
    setBusy(true)
    try {
      const { cards } = await toolsApi.findRights(question, language)
      setFound(cards.filter(isRightsCard))
    } catch (error) {
      toast.error(t(toolErrorKey(error, "notHeard")))
    } finally {
      setBusy(false)
    }
  }
  const matches = found?.length ? found : null
  // A card that a link points to comes first
  const all = isRightsCard(linked)
    ? [linked, ...rightsCards.filter((id) => id !== linked)]
    : rightsCards

  return (
    <ToolPage>
      <ToolCard
        character="hr"
        mood="happy"
        title={t("tileRights")}
        text={t("rightsText")}
        privacy={t("rightsPrivacy")}
      >
        <SpeakOrType
          label={t("rightsAsk")}
          placeholder={t("rightsPlaceholder")}
          initial={words}
          submitText={t("rightsFind")}
          busyText={busy ? t("rightsFinding") : null}
          maxLength={600}
          onSend={(question) => void find(question)}
        />
      </ToolCard>
      <section className="flex flex-col gap-3">
        <h2 className="heading text-2xl" aria-live="polite">
          {matches ? t("rightsBest") : found ? t("rightsNoMatch") : t("rightsAll")}
        </h2>
        {!texts && <div className="h-40 animate-pulse rounded-xl border bg-secondary/60" />}
        {texts &&
          (matches ?? all).map((id, index) => (
            <RightsCard
              key={`${id}-${matches ? "found" : "all"}`}
              id={id}
              text={texts[id]}
              open={matches ? index === 0 : id === linked}
            />
          ))}
        {matches && (
          <PillButton tone="light" onClick={() => setFound(null)}>
            {t("rightsShowAll")}
          </PillButton>
        )}
      </section>
    </ToolPage>
  )
}
