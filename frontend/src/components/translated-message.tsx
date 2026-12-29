import { useState } from "react"
import {
  RiAlertLine,
  RiCheckLine,
  RiFileCopyLine,
  RiLoader4Line,
  RiRefreshLine,
  RiWhatsappLine,
} from "@remixicon/react"
import { toast } from "sonner"

import { PillButton } from "@/components/pill-button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useCopy } from "@/hooks/use-copy"
import { useLanguage, type TextKey } from "@/hooks/use-language"
import { toolsApi } from "@/lib/api/tools-api"
import { pageLanguage, type LanguageCode } from "@/lib/languages"
import { pillClass } from "@/lib/pill-class"
import { whatsAppLink } from "@/lib/share"
import { toolErrorKey } from "@/lib/tool-error"
import type { Translation, TranslationReview } from "@/types/tools"

export interface TranslatedMessageProps {
  original: string
  target: LanguageCode
  translation: Translation
}

const names: Record<TranslationReview["changed"][number], TextKey> = {
  amount: "change_amount",
  payer: "change_payer",
  date: "change_date",
  condition: "change_condition",
  refusal: "change_refusal",
}

/** The translation beside what the original promises. It can't be sent on while they may differ. */
export function TranslatedMessage({ original, target, translation }: TranslatedMessageProps) {
  const { t } = useLanguage()
  const copy = useCopy()
  const [text, setText] = useState(translation.text)
  const [review, setReview] = useState<TranslationReview | null>(translation.review)
  const [confirmed, setConfirmed] = useState(false)
  const [busy, setBusy] = useState(false)
  const terms = review?.terms
  const canSend = review !== null && (review.status === "same" || confirmed)

  async function check() {
    setBusy(true)
    try {
      setReview(await toolsApi.checkTranslation(original, text.trim()))
    } catch (error) {
      toast.error(t(toolErrorKey(error)))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex w-full animate-rise-in flex-col items-start gap-3 rounded-lg bg-secondary p-4">
      {terms && (
        <div className="w-full">
          <h3 className="text-sm font-semibold">{t("termsTitle")}</h3>
          <dl className="mt-1.5 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 text-sm">
            <dt className="text-muted-foreground">{t("termPays")}</dt>
            <dd>{t(`person_${terms.pays}`)}</dd>
            <dt className="text-muted-foreground">{t("termGets")}</dt>
            <dd>{t(`person_${terms.receives}`)}</dd>
            {terms.date && (
              <>
                <dt className="text-muted-foreground">{t("termDate")}</dt>
                <dd>{terms.date}</dd>
              </>
            )}
          </dl>
          {terms.conditional && <p className="mt-1 text-sm">{t("termIf")}</p>}
          {terms.refuses && <p className="mt-1 text-sm">{t("termNo")}</p>}
        </div>
      )}
      <Label htmlFor="translated" className="sr-only">
        {t("translate")}
      </Label>
      <Textarea
        id="translated"
        lang={pageLanguage(target)}
        value={text}
        maxLength={2000}
        onChange={(event) => {
          setText(event.target.value)
          // The old answer was about other words
          setReview(null)
          setConfirmed(false)
        }}
        className="min-h-24 bg-card font-names text-base leading-relaxed"
      />
      {review?.status === "same" && (
        <p role="status" className="flex gap-2 text-sm font-medium">
          <RiCheckLine className="size-5 shrink-0 text-gain" /> {t("reviewSame")}
        </p>
      )}
      {review && review.status !== "same" && (
        <>
          <p role="alert" className="flex gap-2 text-sm font-medium text-destructive">
            <RiAlertLine className="size-5 shrink-0" />
            {review.status === "different"
              ? t("reviewDifferent", {
                  fields: review.changed.map((field) => t(names[field])).join(", "),
                })
              : t("reviewUnchecked")}
          </p>
          <label className="flex cursor-pointer items-start gap-3 text-sm font-medium">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(event) => setConfirmed(event.target.checked)}
              className="mt-0.5 size-5 shrink-0 cursor-pointer accent-[#1e2033]"
            />
            {t("reviewRead")}
          </label>
        </>
      )}
      <div className="flex flex-wrap gap-2">
        {!review && (
          <PillButton
            className="min-h-10 text-sm"
            disabled={busy || !text.trim()}
            onClick={() => void check()}
          >
            {busy ? <RiLoader4Line className="animate-spin" /> : <RiRefreshLine />}
            {t("reviewAgain")}
          </PillButton>
        )}
        <PillButton
          tone="light"
          className="min-h-10 text-sm"
          disabled={!canSend}
          onClick={() => void copy(text)}
        >
          <RiFileCopyLine /> {t("copy")}
        </PillButton>
        {canSend && (
          <a
            href={whatsAppLink(text)}
            target="_blank"
            rel="noreferrer"
            className={pillClass("dark", "min-h-10 text-sm")}
          >
            <RiWhatsappLine /> {t("sendWhatsApp")}
          </a>
        )}
      </div>
    </div>
  )
}
