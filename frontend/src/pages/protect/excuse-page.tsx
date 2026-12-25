import { useState } from "react"
import { RiFileCopyLine } from "@remixicon/react"
import { toast } from "sonner"

import { PillButton } from "@/components/pill-button"
import { SpeakOrType } from "@/components/speak-or-type"
import { ToolCard } from "@/components/tool-card"
import { ToolPage } from "@/components/tool-page"
import { useCopy } from "@/hooks/use-copy"
import { useLanguage } from "@/hooks/use-language"
import { useSaidWords } from "@/hooks/use-said-words"
import { toolsApi } from "@/lib/api/tools-api"
import { toolErrorKey } from "@/lib/tool-error"
import type { ExcuseAnswer } from "@/types/tools"

/** Turns an excuse into one calm answer and one question. */
export default function ExcusePage() {
  const { t, language } = useLanguage()
  const words = useSaidWords()
  const copy = useCopy()
  const [answer, setAnswer] = useState<ExcuseAnswer | null>(null)
  const [busy, setBusy] = useState(false)

  const send = async (excuse: string | Blob) => {
    setBusy(true)
    setAnswer(null)
    try {
      setAnswer(await toolsApi.answerExcuse(excuse, language))
    } catch (error) {
      toast.error(t(toolErrorKey(error, "notHeard")))
    } finally {
      setBusy(false)
    }
  }

  return (
    <ToolPage>
      <ToolCard
        character="friend"
        mood={answer ? "hurt" : "warm"}
        title={t("tileExcuse")}
        text={t("excuseText")}
        privacy={t("excusePrivacy")}
      >
        <SpeakOrType
          label={t("excuseAsk")}
          placeholder={t("excusePlaceholder")}
          initial={words}
          submitText={t("excuseGo")}
          busyText={busy ? t("excuseBusy") : null}
          maxLength={600}
          onSend={(excuse) => void send(excuse)}
        />
        {answer && (
          <div role="status" className="flex w-full animate-rise-in flex-col items-start gap-4">
            <p className="text-sm break-words text-muted-foreground">“{answer.said}”</p>
            <dl className="flex w-full flex-col gap-4 rounded-xl bg-primary p-5 text-primary-foreground">
              <div>
                <dt className="text-sm opacity-80">{t("planYouSay")}</dt>
                <dd className="mt-1 text-xl leading-relaxed">{answer.you_say}</dd>
              </div>
              <div>
                <dt className="text-sm opacity-80">{t("excuseThen")}</dt>
                <dd className="mt-1 text-xl leading-relaxed">{answer.then_ask}</dd>
              </div>
            </dl>
            <PillButton
              tone="light"
              onClick={() => void copy(`${answer.you_say} ${answer.then_ask}`)}
            >
              <RiFileCopyLine /> {t("copy")}
            </PillButton>
            <p className="text-sm text-muted-foreground">{t("excuseNote")}</p>
          </div>
        )}
      </ToolCard>
    </ToolPage>
  )
}
