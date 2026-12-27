import { useState, type FormEvent } from "react"
import { RiFileCopyLine, RiLinksLine, RiWhatsappLine } from "@remixicon/react"

import { useSearchParams } from "react-router"

import { PillButton } from "@/components/pill-button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useCopy } from "@/hooks/use-copy"
import { useLanguage } from "@/hooks/use-language"
import { useLevels } from "@/hooks/use-levels"
import { drill, drillCalls, drillLink, isCall, type DrillCall, type SentDrill } from "@/lib/drill"
import { isLanguage, languages, type LanguageCode } from "@/lib/languages"
import { pillClass } from "@/lib/pill-class"
import { whatsAppLink } from "@/lib/share"

const select =
  "h-11 w-full cursor-pointer rounded-lg border bg-background px-3 text-base outline-none focus-visible:ring-3 focus-visible:ring-ring/50"

/** Makes a practice call for one person. */
export function DrillForm() {
  const { t, language: mine } = useLanguage()
  const copy = useCopy()
  const levels = useLevels()
  // Chosen on the scam check page. Only the kind of call is in the address
  const wanted = useSearchParams()[0].get("call")
  const [name, setName] = useState("")
  const [from, setFrom] = useState("")
  const [language, setLanguage] = useState<LanguageCode>(mine)
  const [call, setCall] = useState<DrillCall>(isCall(wanted) ? wanted : "relative")
  const [made, setMade] = useState<SentDrill | null>(null)
  const nameOf = (id: DrillCall) =>
    (Array.isArray(levels) && levels.find((level) => level.id === id)?.name) || id

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setMade(drill.send({ name, from, language, call }))
  }
  const message =
    made &&
    t("familyMessage", {
      name: made.name,
      from: made.from,
      link: drillLink(made),
    })

  return (
    <form onSubmit={submit} className="flex w-full flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="drill-name">{t("familyWho")}</Label>
          <Input
            id="drill-name"
            required
            value={name}
            maxLength={24}
            autoComplete="off"
            placeholder={t("familyWhoExample")}
            className="h-11 text-base"
            onChange={(event) => setName(event.target.value)}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="drill-from">{t("familyYou")}</Label>
          <Input
            id="drill-from"
            required
            value={from}
            maxLength={24}
            autoComplete="given-name"
            className="h-11 text-base"
            onChange={(event) => setFrom(event.target.value)}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="drill-language">{t("familyLanguage")}</Label>
          <select
            id="drill-language"
            value={language}
            onChange={(event) => isLanguage(event.target.value) && setLanguage(event.target.value)}
            className={`${select} font-names`}
          >
            {languages.map(({ code, name: label }) => (
              <option key={code} value={code}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="drill-call">{t("familyScam")}</Label>
          <select
            id="drill-call"
            value={call}
            onChange={(event) => setCall(event.target.value as DrillCall)}
            className={select}
          >
            {drillCalls.map((id) => (
              <option key={id} value={id}>
                {nameOf(id)}
              </option>
            ))}
          </select>
        </div>
      </div>
      <PillButton type="submit" disabled={!name.trim() || !from.trim()}>
        <RiLinksLine /> {t("familyMake")}
      </PillButton>

      {made && message && (
        <section
          role="status"
          className="flex animate-rise-in flex-col gap-3 rounded-lg bg-secondary p-4"
        >
          <h3 className="font-semibold">{t("familyReady", { name: made.name })}</h3>
          <p className="text-sm leading-relaxed break-words">{message}</p>
          <div className="flex flex-wrap gap-3">
            <a
              href={whatsAppLink(message)}
              target="_blank"
              rel="noreferrer"
              className={pillClass("dark")}
            >
              <RiWhatsappLine /> {t("familySend")}
            </a>
            <PillButton tone="light" type="button" onClick={() => void copy(drillLink(made))}>
              <RiFileCopyLine /> {t("familyCopy")}
            </PillButton>
          </div>
        </section>
      )}
    </form>
  )
}
