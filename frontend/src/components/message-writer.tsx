import { useState } from "react"
import { RiFileCopyLine } from "@remixicon/react"
import { toast } from "sonner"

import { MessageSteps } from "@/components/message-steps"
import { PillButton } from "@/components/pill-button"
import { RecordButton } from "@/components/record-button"
import { ToolCard } from "@/components/tool-card"
import { TranslateMessage } from "@/components/translate-message"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useLanguage } from "@/hooks/use-language"
import { toolsApi } from "@/lib/api/tools-api"
import { pageLanguage, type LanguageCode } from "@/lib/languages"
import { toolErrorKey } from "@/lib/tool-error"

const MAX_CHARACTERS = 2000

/** Turns speech into a message to send, and into the other person's language if needed. */
export function MessageWriter({ under }: { under?: boolean }) {
  const { t, language } = useLanguage()
  const [text, setText] = useState("")
  // The language the message was spoken in, even if the page's language changes later
  const [source, setSource] = useState<LanguageCode>(language)
  const [busy, setBusy] = useState(false)

  const write = async (clip: Blob) => {
    setBusy(true)
    try {
      const message = await toolsApi.writeMessage(clip, language)
      setText(message.text)
      setSource(language)
    } catch (error) {
      toast.error(t(toolErrorKey(error, "notHeard")))
    } finally {
      setBusy(false)
    }
  }

  const copy = async (message: string) => {
    try {
      await navigator.clipboard.writeText(message)
      toast.success(t("copied"))
    } catch {
      toast.error(t("toolFailed"))
    }
  }

  return (
    <ToolCard
      under={under}
      id="message"
      character="friend"
      mood={text ? "happy" : "warm"}
      title={t("writeTitle")}
      text={t("writeText")}
      privacy={t("writePrivacy")}
    >
      {!text && <MessageSteps />}
      <RecordButton busyText={busy ? t("writing") : null} onRecorded={(clip) => void write(clip)} />

      {text && (
        <div className="flex w-full animate-rise-in flex-col items-start gap-3">
          <Label htmlFor="my-message">{t("yourMessage")}</Label>
          <Textarea
            id="my-message"
            lang={pageLanguage(source)}
            value={text}
            maxLength={MAX_CHARACTERS}
            onChange={(event) => setText(event.target.value)}
            className="min-h-28 text-base leading-relaxed"
          />
          <PillButton tone="light" className="min-h-10 text-sm" onClick={() => void copy(text)}>
            <RiFileCopyLine /> {t("copy")}
          </PillButton>

          <TranslateMessage key={source} text={text} source={source} />
        </div>
      )}
    </ToolCard>
  )
}
