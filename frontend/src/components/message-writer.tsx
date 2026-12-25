import { useState } from "react"
import { RiAlertLine, RiFileCopyLine, RiLoader4Line, RiTranslate2 } from "@remixicon/react"
import { toast } from "sonner"

import { PillButton } from "@/components/pill-button"
import { RecordButton } from "@/components/record-button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useLanguage } from "@/hooks/use-language"
import { toolsApi } from "@/lib/api/tools-api"
import { isLanguage, languages, type LanguageCode } from "@/lib/languages"
import { toolErrorKey } from "@/lib/tool-error"
import type { Translation } from "@/types/tools"

const MAX_CHARACTERS = 2000

/** Turns speech into a message to send, and into the other person's language if needed. */
export function MessageWriter() {
  const { t, language } = useLanguage()
  const [text, setText] = useState("")
  // The language the message was spoken in, even if the page's language changes later
  const [source, setSource] = useState<LanguageCode>(language)
  const [target, setTarget] = useState<LanguageCode | null>(null)
  const [translation, setTranslation] = useState<Translation | null>(null)
  const [busy, setBusy] = useState<"writing" | "translating" | null>(null)
  const choices = languages.filter(({ code }) => code !== source)

  const write = async (clip: Blob) => {
    setBusy("writing")
    try {
      const message = await toolsApi.writeMessage(clip, language)
      setText(message.text)
      setSource(language)
      setTarget(null)
      setTranslation(null)
    } catch (error) {
      toast.error(t(toolErrorKey(error, "notHeard")))
    } finally {
      setBusy(null)
    }
  }

  const translate = async () => {
    if (!target) return
    setBusy("translating")
    try {
      setTranslation(await toolsApi.translate(text.trim(), source, target))
    } catch (error) {
      toast.error(t(toolErrorKey(error)))
    } finally {
      setBusy(null)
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
    <section
      id="message"
      className="flex min-w-0 scroll-mt-24 flex-col items-start gap-4 rounded-xl border bg-card p-5 sm:p-6"
    >
      <header>
        <h2 className="heading text-2xl sm:text-3xl">{t("writeTitle")}</h2>
        <p className="mt-1 leading-relaxed text-muted-foreground">{t("writeText")}</p>
      </header>
      <RecordButton
        busyText={busy === "writing" ? t("writing") : null}
        onRecorded={(clip) => void write(clip)}
      />

      {text && (
        <div className="flex w-full animate-rise-in flex-col items-start gap-3">
          <Label htmlFor="my-message">{t("yourMessage")}</Label>
          <Textarea
            id="my-message"
            lang={source}
            value={text}
            maxLength={MAX_CHARACTERS}
            onChange={(event) => {
              setText(event.target.value)
              setTranslation(null)
            }}
            className="min-h-28 text-base leading-relaxed"
          />
          <PillButton tone="light" className="h-10 text-sm" onClick={() => void copy(text)}>
            <RiFileCopyLine /> {t("copy")}
          </PillButton>

          <div className="flex w-full flex-wrap items-center gap-2 border-t pt-4">
            <Label htmlFor="their-language" className="w-full">
              {t("theirLanguage")}
            </Label>
            <select
              id="their-language"
              value={target ?? ""}
              onChange={(event) => {
                setTarget(isLanguage(event.target.value) ? event.target.value : null)
                setTranslation(null)
              }}
              className="h-10 min-w-0 flex-1 cursor-pointer rounded-lg border bg-background px-3 font-names outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:max-w-56"
            >
              <option value="">–</option>
              {choices.map(({ code, name }) => (
                <option key={code} value={code}>
                  {name}
                </option>
              ))}
            </select>
            <PillButton
              className="h-10 text-sm"
              disabled={!target || !text.trim() || busy !== null}
              onClick={() => void translate()}
            >
              {busy === "translating" ? (
                <RiLoader4Line className="animate-spin" />
              ) : (
                <RiTranslate2 />
              )}{" "}
              {t("translate")}
            </PillButton>
          </div>

          {translation && target && (
            <div className="flex w-full animate-rise-in flex-col items-start gap-3 rounded-lg bg-secondary p-4">
              <p lang={target} className="w-full font-names leading-relaxed break-words">
                {translation.text}
              </p>
              {!translation.same_numbers && (
                <p role="alert" className="flex gap-2 text-sm font-medium text-destructive">
                  <RiAlertLine className="size-5 shrink-0" /> {t("checkAmounts")}
                </p>
              )}
              <PillButton
                tone="light"
                className="h-10 text-sm"
                onClick={() => void copy(translation.text)}
              >
                <RiFileCopyLine /> {t("copy")}
              </PillButton>
            </div>
          )}
        </div>
      )}
      <p className="text-sm leading-relaxed text-muted-foreground">{t("writePrivacy")}</p>
    </section>
  )
}
