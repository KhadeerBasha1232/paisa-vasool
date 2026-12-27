import { useState, type FormEvent } from "react"
import { RiAddLine, RiArrowLeftLine, RiCloseLine } from "@remixicon/react"
import { Link, Navigate, useParams } from "react-router"

import { PillButton } from "@/components/pill-button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useLanguage } from "@/hooks/use-language"
import { cases, isReady, useCases } from "@/lib/cases"
import { formatRupees } from "@/lib/format-rupees"
import { newId } from "@/lib/new-id"
import { dayFromNow } from "@/lib/promises"
import { CaseLetter } from "@/pages/case/components/case-letter"
import { CaseResearch } from "@/pages/case/components/case-research"
import { CaseRights } from "@/pages/case/components/case-rights"
import { paths } from "@/routes/paths"

const papers = ["keepBill", "keepChat", "keepPaid", "keepDeal"] as const
const card = "flex flex-col gap-4 rounded-xl border bg-card p-4 sm:p-5"

/** When talking didn't settle it: the facts in order, the proof, official pages and a complaint. */
export default function NextPage() {
  const { t, language } = useLanguage()
  const { id = "" } = useParams()
  const item = useCases().find((saved) => saved.id === id)
  const [day, setDay] = useState(() => dayFromNow())
  const [text, setText] = useState("")
  if (!item) return <Navigate to={paths.cases} replace />
  if (!isReady(item)) return <Navigate to={paths.case(id, "check")} replace />

  const { events = [], ready = [] } = item
  const started = new Date(item.created)
  const two = (value: number) => String(value).padStart(2, "0")
  const timeline = [
    ...events,
    {
      id: "",
      day: `${started.getFullYear()}-${two(started.getMonth() + 1)}-${two(started.getDate())}`,
      text: t("nextStarted"),
    },
    ...(item.date ? [{ id: "", day: item.date, text: t("nextPromised") }] : []),
  ].sort((a, b) => a.day.localeCompare(b.day))
  const show = (value: string) =>
    new Date(`${value}T00:00`).toLocaleDateString(language.replace("od-", "or-"), {
      day: "numeric",
      month: "short",
      year: "numeric",
    })

  const add = (event: FormEvent) => {
    event.preventDefault()
    if (!text.trim() || !day) return
    cases.update(id, { events: [...events, { id: newId(), day, text: text.trim() }] })
    setText("")
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-5 pt-2 pb-16 lg:px-8 lg:pt-6">
      <Link
        to={paths.case(id, "done")}
        className="group flex w-fit max-w-full items-center gap-1 py-2 font-medium transition-transform active:scale-95"
      >
        <RiArrowLeftLine className="size-5 shrink-0 transition-transform group-hover:-translate-x-1" />{" "}
        <span className="truncate">{item.topic || t("caseTitle")}</span>
      </Link>
      <header>
        <h1 className="heading text-4xl sm:text-5xl">{t("nextTitle")}</h1>
        <p className="mt-2 text-lg leading-relaxed">{t("nextText")}</p>
      </header>

      <section className="flex flex-col gap-3">
        <h2 className="heading text-2xl">{t("nextYours")}</h2>
        <div className={card}>
          <p className="leading-relaxed">
            {t("letterMoney", {
              offer: formatRupees(item.offer),
              target: formatRupees(item.target),
            })}
          </p>
          {item.facts.length > 0 && (
            <ul className="flex list-disc flex-col gap-1.5 ps-5 leading-relaxed">
              {item.facts.map((fact, place) => (
                <li key={place} className="break-words">
                  {fact}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="heading text-2xl">{t("nextWhen")}</h2>
        <div className={card}>
          <ol className="flex flex-col gap-3 border-s-2 border-saffron/50 ps-4">
            {timeline.map((one, place) => (
              <li key={one.id || `own-${place}`} className="flex items-start gap-3">
                <span className="min-w-0 flex-1">
                  <span className="block text-sm text-muted-foreground">{show(one.day)}</span>
                  <span className="leading-relaxed break-words">{one.text}</span>
                </span>
                {one.id && (
                  <button
                    type="button"
                    aria-label={`${t("remove")} ${one.text}`}
                    onClick={() =>
                      cases.update(id, { events: events.filter((event) => event.id !== one.id) })
                    }
                    className="grid size-9 shrink-0 place-items-center rounded-full outline-none hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <RiCloseLine className="size-5" />
                  </button>
                )}
              </li>
            ))}
          </ol>
          <form onSubmit={add} className="flex flex-col items-start gap-3 border-t pt-4">
            <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-[11rem_1fr]">
              <div className="flex flex-col gap-2">
                <Label htmlFor="event-day">{t("nextDay")}</Label>
                <Input
                  id="event-day"
                  type="date"
                  value={day}
                  className="h-11 text-base"
                  onChange={(event) => setDay(event.target.value)}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="event-text">{t("nextEvent")}</Label>
                <Input
                  id="event-text"
                  value={text}
                  maxLength={160}
                  autoComplete="off"
                  className="h-11 text-base"
                  onChange={(event) => setText(event.target.value)}
                />
              </div>
            </div>
            <PillButton
              type="submit"
              tone="light"
              className="h-auto min-h-11 py-2 text-sm"
              disabled={!text.trim() || !day}
            >
              <RiAddLine /> {t("nextAdd")}
            </PillButton>
          </form>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="heading text-2xl">{t("nextProof")}</h2>
        <ul className={card}>
          {papers.map((paper) => (
            <li key={paper}>
              <label className="flex cursor-pointer items-start gap-3 font-medium">
                <input
                  type="checkbox"
                  checked={ready.includes(paper)}
                  onChange={(event) =>
                    cases.update(id, {
                      ready: event.target.checked
                        ? [...ready, paper]
                        : ready.filter((name) => name !== paper),
                    })
                  }
                  className="mt-0.5 size-5 shrink-0 cursor-pointer accent-[#1e2033]"
                />
                {t(paper)}
              </label>
            </li>
          ))}
        </ul>
      </section>

      <CaseRights item={item} />
      <CaseResearch item={item} />
      <CaseLetter key={language} item={item} timeline={events} showDay={show} />
    </main>
  )
}
