import { useEffect } from "react"
import { RiAlertLine, RiPhoneFill, RiShieldCheckFill, RiWhatsappLine } from "@remixicon/react"
import { useLocation, useNavigate } from "react-router"

import { LanguageSelect } from "@/components/language-select"
import { PillButton } from "@/components/pill-button"
import { PillLink } from "@/components/pill-link"
import { useDrillResult } from "@/hooks/use-drill-result"
import { useLanguage } from "@/hooks/use-language"
import { drill, resultLink, useReceivedDrill, type ReceivedDrill } from "@/lib/drill"
import { formatRupees } from "@/lib/format-rupees"
import { pillClass } from "@/lib/pill-class"
import { whatsAppLink } from "@/lib/share"
import { setLargeText } from "@/lib/text-size"
import { paths } from "@/routes/paths"

function Welcome({ item }: { item: ReceivedDrill }) {
  const { t } = useLanguage()
  return (
    <>
      <h1 className="heading text-4xl leading-tight">
        {item.name ? t("drillFor", { name: item.name }) : t("drillHello")}
      </h1>
      {item.from && <p className="text-xl">{t("drillFrom", { name: item.from })}</p>}
      <p className="text-2xl leading-relaxed">{t("drillIntro")}</p>
      <p className="text-lg leading-relaxed">{t("drillHow")}</p>
      <p className="flex gap-3 rounded-xl bg-[#fff8f0] p-4 text-lg leading-relaxed">
        <RiAlertLine className="mt-1 size-6 shrink-0 text-saffron" /> {t("drillNever")}
      </p>
      <PillLink to={paths.drillCall(item.call)} className="min-h-16 text-xl">
        <RiPhoneFill /> {t("drillStart")}
      </PillLink>
    </>
  )
}

function Finished({
  item,
  result,
}: {
  item: ReceivedDrill
  result: NonNullable<ReceivedDrill["result"]>
}) {
  const { t } = useLanguage()
  const describe = useDrillResult()
  const { outcome, seconds, amount, lesson, signs } = result
  const title = {
    hung_up: t("drillWon"),
    stayed: t("drillLate"),
    paid: t("drillLost", { amount: formatRupees(amount) }),
  }[outcome]
  const tell = t("drillTellText", {
    result: describe(result),
    link: resultLink(item, { outcome, seconds }),
  })
  return (
    <>
      <h1 className="heading text-4xl leading-tight">{title}</h1>
      <p className="text-xl leading-relaxed">
        {outcome === "hung_up" ? t("drillWonText", { seconds }) : t("drillLostText")}
      </p>
      <section className="rounded-xl bg-primary p-5 text-primary-foreground">
        <h2 className="flex items-center gap-2 font-semibold text-[#ffb266]">
          <RiShieldCheckFill className="size-6" /> {t("lesson")}
        </h2>
        <p className="mt-2 text-xl leading-relaxed">{lesson}</p>
      </section>
      <ul className="flex flex-col gap-3" aria-label={t("signs")}>
        {signs.map((sign) => (
          <li key={sign} className="flex gap-3 rounded-xl border bg-card p-4 text-lg">
            <RiAlertLine className="mt-0.5 size-6 shrink-0 text-saffron" /> {sign}
          </li>
        ))}
      </ul>
      <a
        href={whatsAppLink(tell)}
        target="_blank"
        rel="noreferrer"
        className={pillClass("dark", "h-auto min-h-14 py-2.5 text-lg whitespace-normal")}
      >
        <RiWhatsappLine /> {item.from ? t("drillTell", { name: item.from }) : t("drillTellAny")}
      </a>
      <p className="text-center text-muted-foreground">{t("drillYours")}</p>
      <PillButton tone="light" className="min-h-13 text-lg" onClick={drill.again}>
        {t("drillAgain")}
      </PillButton>
    </>
  )
}

/** Opened from a family member's link. Large text, one thing at a time, and no menu. */
export default function DrillPage() {
  const { t, setLanguage } = useLanguage()
  const item = useReceivedDrill()
  const { hash, pathname } = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    if (!hash) return
    const found = drill.receive(hash)
    if (found) {
      setLanguage(found.language)
      setLargeText(true)
    }
    void navigate(pathname, { replace: true })
  }, [hash, navigate, pathname, setLanguage])

  return (
    <div className="relative isolate min-h-svh">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[24rem] sunrise" />
      <main className="mx-auto flex w-full max-w-xl flex-col gap-5 px-5 py-4">
        <div className="flex items-center justify-between gap-3">
          <span className="rounded-sm bg-[#ffd166] px-3 py-1 text-sm font-semibold">
            {t("practiceCall")}
          </span>
          <LanguageSelect />
        </div>
        {!item && <p className="py-16 text-center text-xl leading-relaxed">{t("drillNone")}</p>}
        {item && !item.result && <Welcome item={item} />}
        {item?.result && <Finished item={item} result={item.result} />}
      </main>
    </div>
  )
}
