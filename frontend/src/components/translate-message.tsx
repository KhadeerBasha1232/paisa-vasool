import { useId, useState } from "react"
import { RiLoader4Line, RiTranslate2 } from "@remixicon/react"
import { toast } from "sonner"

import { PillButton } from "@/components/pill-button"
import { TranslatedMessage } from "@/components/translated-message"
import { Label } from "@/components/ui/label"
import { useLanguage } from "@/hooks/use-language"
import { toolsApi } from "@/lib/api/tools-api"
import { isLanguage, languages, type LanguageCode } from "@/lib/languages"
import { toolErrorKey } from "@/lib/tool-error"
import type { Translation } from "@/types/tools"

export interface TranslateMessageProps {
  text: string
  /** The language the message is written in */
  source: LanguageCode
}

/** Puts a finished message into the other person's language, then checks it says the same. */
export function TranslateMessage({ text, source }: TranslateMessageProps) {
  const { t } = useLanguage()
  const id = useId()
  const [target, setTarget] = useState<LanguageCode | null>(null)
  const [answer, setAnswer] = useState<{ from: string; translation: Translation } | null>(null)
  const [busy, setBusy] = useState(false)
  const original = text.trim()
  // The message was changed after it was translated
  const translation = answer?.from === original ? answer.translation : null

  const translate = async () => {
    if (!target) return
    setBusy(true)
    try {
      const done = await toolsApi.translate(original, source, target)
      setAnswer({ from: original, translation: done })
    } catch (error) {
      toast.error(t(toolErrorKey(error)))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <div className="flex w-full flex-wrap items-center gap-2 border-t pt-4">
        <Label htmlFor={id} className="w-full">
          {t("theirLanguage")}
        </Label>
        <select
          id={id}
          value={target ?? ""}
          onChange={(event) => {
            setTarget(isLanguage(event.target.value) ? event.target.value : null)
            setAnswer(null)
          }}
          className="h-10 min-w-0 flex-1 cursor-pointer rounded-lg border bg-background px-3 font-names outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:max-w-56"
        >
          <option value="">–</option>
          {languages
            .filter(({ code }) => code !== source)
            .map(({ code, name }) => (
              <option key={code} value={code}>
                {name}
              </option>
            ))}
        </select>
        <PillButton
          className="min-h-10 text-sm"
          disabled={!target || !original || busy}
          onClick={() => void translate()}
        >
          {busy ? <RiLoader4Line className="animate-spin" /> : <RiTranslate2 />} {t("translate")}
        </PillButton>
      </div>
      {translation && target && (
        <TranslatedMessage
          key={translation.text}
          original={original}
          target={target}
          translation={translation}
        />
      )}
    </>
  )
}
