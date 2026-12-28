import { useRef, useState } from "react"
import { RiCheckLine, RiDownloadLine, RiShareLine } from "@remixicon/react"
import { useLocation } from "react-router"
import { toast } from "sonner"

import { ExactInput } from "@/components/exact-input"
import { LanguageField } from "@/components/language-field"
import { PillButton } from "@/components/pill-button"
import { ToolCard } from "@/components/tool-card"
import { ToolPage } from "@/components/tool-page"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useLanguage, type TextKey } from "@/hooks/use-language"
import { useTextsIn } from "@/hooks/use-texts-in"
import { dealPicture } from "@/lib/deal-picture"
import { formatExact } from "@/lib/format-rupees"
import { pageLanguage } from "@/lib/languages"
import { useOtherLanguage } from "@/lib/other-language"
import { toPaise, toRupees } from "@/lib/paise"
import { dayFromNow, promises } from "@/lib/promises"
import { downloadFile, shareText } from "@/lib/share"
import { showDay } from "@/lib/show-day"
import { ChangeCheck } from "@/pages/protect/components/checks/change-check"
import { ReadBack } from "@/pages/protect/components/checks/read-back"

interface Row {
  label: TextKey
  value: string
}

/** One slip in two languages, so both sides keep the same price, date and details. */
export default function DealPage() {
  const { t, language } = useLanguage()
  const [theirs, setTheirs] = useOtherLanguage(language)
  const other = useTextsIn(theirs)
  const title = useRef<HTMLHeadingElement>(null)
  const [work, setWork] = useState("")
  const [who, setWho] = useState("")
  // The price just agreed in Talk across two languages
  const agreed = (useLocation().state as { price?: number | null } | null)?.price ?? null
  const [price, setPrice] = useState<number | null>(agreed)
  const [paid, setPaid] = useState<number | null>(null)
  const [day, setDay] = useState(() => dayFromNow(7))
  const [included, setIncluded] = useState("")
  const [saved, setSaved] = useState(false)

  const rest = price ? toRupees(toPaise(price) - toPaise(paid ?? 0)) : 0
  const ready = Boolean(work.trim() && who.trim() && price && rest >= 0)
  const rows: Row[] = ready
    ? [
        { label: "dealWork", value: work.trim() },
        { label: "dealWho", value: who.trim() },
        { label: "dealPrice", value: formatExact(price!) },
        { label: "dealPaid", value: formatExact(paid ?? 0) },
        { label: "dealRest", value: formatExact(rest) },
        ...(day ? [{ label: "dealDay" as const, value: showDay(day, language) }] : []),
        ...(included.trim() ? [{ label: "dealIncluded" as const, value: included.trim() }] : []),
      ]
    : []
  // The same label in the other language beside it, once that language has arrived
  const both = (key: TextKey) => (other?.[key] ? `${t(key)} · ${other[key]}` : t(key))

  const makePicture = () =>
    dealPicture(title.current!, {
      title: t("dealSlip"),
      rows: rows.map(({ label, value }) => ({ label: both(label), value })),
      note: t("dealNote"),
    })
  async function save() {
    try {
      downloadFile(await makePicture(), "paisa-vasool-deal.png")
    } catch {
      toast.error(t("toolFailed"))
    }
  }
  async function share() {
    const text = rows.map(({ label, value }) => `${both(label)}: ${value}`).join("\n")
    try {
      if ((await shareText(text, await makePicture().catch(() => null))) === "copied") {
        toast.success(t("copied"))
      }
    } catch {
      toast.error(t("toolFailed"))
    }
  }
  const keep = () => {
    const kept = promises.add({
      name: `${who.trim()} · ${work.trim()}`.slice(0, 60),
      amount: rest,
      due: day,
      direction: "out",
      next: null,
    })
    if (!kept) toast.warning(t("storageFailed"))
    setSaved(true)
  }

  const words = [
    { id: "deal-work", label: "dealWork", value: work, set: setWork, example: "dealExample" },
    { id: "deal-who", label: "dealWho", value: who, set: setWho },
  ] as const satisfies {
    id: string
    label: TextKey
    value: string
    set: unknown
    example?: TextKey
  }[]

  return (
    <ToolPage>
      <ToolCard character="repair" mood="happy" title={t("dealTitle")} text={t("dealText")}>
        <LanguageField
          label={t("familyLanguage")}
          value={theirs}
          except={language}
          onChange={setTheirs}
        />
        {/* A slip that was changed can go to the promise list again */}
        <div
          className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2"
          onChange={() => setSaved(false)}
        >
          {words.map((field) => (
            <div key={field.id} className="flex flex-col gap-2">
              <Label htmlFor={field.id}>{t(field.label)}</Label>
              <Input
                id={field.id}
                value={field.value}
                maxLength={60}
                autoComplete="off"
                placeholder={"example" in field ? t(field.example) : undefined}
                className="h-11 text-base"
                onChange={(event) => field.set(event.target.value)}
              />
            </div>
          ))}
          <div className="flex flex-col gap-2">
            <Label htmlFor="deal-price">{t("dealPrice")}</Label>
            <ExactInput id="deal-price" value={price} onChange={setPrice} />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="deal-paid">{t("dealPaid")}</Label>
            <ExactInput id="deal-paid" value={paid} onChange={setPaid} />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="deal-day">{t("dealDay")}</Label>
            <Input
              id="deal-day"
              type="date"
              value={day}
              className="h-11 text-base"
              onChange={(event) => setDay(event.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="deal-included">{t("dealIncluded")}</Label>
            <Input
              id="deal-included"
              value={included}
              maxLength={120}
              autoComplete="off"
              className="h-11 text-base"
              onChange={(event) => setIncluded(event.target.value)}
            />
          </div>
        </div>
        {rest < 0 && (
          <p role="alert" className="font-medium text-destructive">
            {t("dealOver")}
          </p>
        )}
      </ToolCard>

      <ReadBack
        onUse={({ total, paid: advance, day: finish }) => {
          setPrice(total)
          setPaid(advance)
          setDay(finish)
          setSaved(false)
        }}
      />

      {ready && (
        <section className="flex animate-rise-in flex-col gap-4 rounded-xl border bg-card p-5 sm:p-6">
          <h2 ref={title} className="heading text-3xl">
            {t("dealSlip")}
          </h2>
          <dl className="divide-y">
            {rows.map(({ label, value }) => (
              <div key={label} className="py-3">
                <dt className="text-sm text-muted-foreground">
                  {t(label)}
                  {other?.[label] && <span lang={pageLanguage(theirs)}> · {other[label]}</span>}
                </dt>
                <dd className="text-lg font-semibold break-words">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="text-sm leading-relaxed text-muted-foreground">{t("dealNote")}</p>
          <div className="flex flex-wrap gap-3">
            <PillButton onClick={() => void share()}>
              <RiShareLine /> {t("share")}
            </PillButton>
            <PillButton tone="light" onClick={() => void save()}>
              <RiDownloadLine /> {t("proofPicture")}
            </PillButton>
            {rest > 0 && (
              <PillButton
                tone="light"
                className="h-auto min-h-12 py-2"
                disabled={saved}
                onClick={keep}
              >
                {saved && <RiCheckLine />} {t("dealKeep", { amount: formatExact(rest) })}
              </PillButton>
            )}
          </div>
        </section>
      )}
      <ChangeCheck language={theirs} />
    </ToolPage>
  )
}
