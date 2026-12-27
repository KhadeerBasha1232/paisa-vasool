import { useState } from "react"
import { RiArrowRightLine } from "@remixicon/react"
import { toast } from "sonner"

import { PillLink } from "@/components/pill-link"
import { RupeeInput } from "@/components/rupee-input"
import { SpeakOrType } from "@/components/speak-or-type"
import { ToolCard } from "@/components/tool-card"
import { ToolPage } from "@/components/tool-page"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useLanguage } from "@/hooks/use-language"
import { useSaidWords } from "@/hooks/use-said-words"
import { toolsApi } from "@/lib/api/tools-api"
import { toolErrorKey } from "@/lib/tool-error"
import { EmiResult } from "@/pages/protect/components/emi-result"
import { paths } from "@/routes/paths"
import type { EmiFigures } from "@/types/tools"

/** The same limit as the backend, 30 years */
const MAX_MONTHS = 360
const nothing: EmiFigures = { price: null, monthly: null, months: null, fee: null, down: null }

/** Shows what "only this much a month" adds up to. Filling it in by hand needs no server. */
export default function EmiPage() {
  const { t, language } = useLanguage()
  const words = useSaidWords()
  const [figures, setFigures] = useState(nothing)
  const [busy, setBusy] = useState(false)
  const set = (change: Partial<EmiFigures>) => setFigures((current) => ({ ...current, ...change }))

  const send = async (offer: string | Blob) => {
    setBusy(true)
    try {
      const { price, monthly, months, fee, down } = await toolsApi.readEmi(offer, language)
      setFigures({ price, monthly, months, fee, down })
    } catch (error) {
      toast.error(t(toolErrorKey(error, "emiNotFound")))
    } finally {
      setBusy(false)
    }
  }

  return (
    <ToolPage>
      <ToolCard
        character="broker"
        mood="warm"
        title={t("emiTitle")}
        text={t("emiText")}
        privacy={t("emiPrivacy")}
      >
        <SpeakOrType
          label={t("emiSay")}
          placeholder={t("emiExample")}
          initial={words}
          submitText={t("emiRead")}
          busyText={busy ? t("caseReading") : null}
          maxLength={600}
          onSend={(offer) => void send(offer)}
        />
        <fieldset className="grid w-full grid-cols-1 gap-4 border-t pt-4 sm:grid-cols-2">
          <legend className="sr-only">{t("emiCheck")}</legend>
          <p aria-hidden="true" className="font-semibold sm:col-span-2">
            {t("emiCheck")}
          </p>
          <div className="flex flex-col gap-2 sm:col-span-2">
            <Label htmlFor="emi-price" className="leading-snug">{t("emiPrice")}</Label>
            <RupeeInput
              id="emi-price"
              value={figures.price}
              onChange={(price) => set({ price })}
            />
          </div>
          <div className="flex flex-col justify-end gap-2">
            <Label htmlFor="emi-monthly" className="leading-snug">{t("emiMonthly")}</Label>
            <RupeeInput
              id="emi-monthly"
              value={figures.monthly}
              onChange={(monthly) => set({ monthly })}
            />
          </div>
          <div className="flex flex-col justify-end gap-2">
            <Label htmlFor="emi-months" className="leading-snug">{t("emiMonths")}</Label>
            <Input
              id="emi-months"
              inputMode="numeric"
              autoComplete="off"
              value={figures.months ?? ""}
              onChange={(event) => {
                const digits = event.target.value.replace(/\D/g, "").slice(0, 3)
                set({ months: Number(digits) ? Math.min(Number(digits), MAX_MONTHS) : null })
              }}
              className="h-11 text-base tabular-nums"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="emi-fee" className="leading-snug">{t("emiFee")}</Label>
            <RupeeInput id="emi-fee" value={figures.fee} onChange={(fee) => set({ fee })} />
            {figures.fee === null && (
              <button
                type="button"
                className="w-fit text-start text-sm font-medium underline underline-offset-4"
                onClick={() => set({ fee: 0 })}
              >
                {t("emiIsNone")}
              </button>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="emi-down" className="leading-snug">{t("emiDown")}</Label>
            <RupeeInput id="emi-down" value={figures.down} onChange={(down) => set({ down })} />
            {figures.down === null && (
              <button
                type="button"
                className="w-fit text-start text-sm font-medium underline underline-offset-4"
                onClick={() => set({ down: 0 })}
              >
                {t("emiIsNone")}
              </button>
            )}
          </div>
        </fieldset>
        <EmiResult figures={figures} />
        <PillLink tone="light" to={paths.emiPractice} className="h-auto min-h-12 py-2">
          {t("trapTitle")} <RiArrowRightLine />
        </PillLink>
      </ToolCard>
    </ToolPage>
  )
}
