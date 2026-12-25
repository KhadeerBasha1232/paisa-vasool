import { useState } from "react"
import { RiCheckboxBlankLine, RiCheckboxFill, RiCloseLine } from "@remixicon/react"
import { Link, Navigate, useParams } from "react-router"

import { useLanguage } from "@/hooks/use-language"
import { isReady, useCases } from "@/lib/cases"
import { formatRupees } from "@/lib/format-rupees"
import { cn } from "@/lib/utils"
import { paths } from "@/routes/paths"

/** One calm screen in large text, for keeping open during the real call. */
export default function CueCardPage() {
  const { t } = useLanguage()
  const { id = "" } = useParams()
  const item = useCases().find((saved) => saved.id === id)
  const [said, setSaid] = useState<number[]>([])
  if (!item || !isReady(item)) return <Navigate to={paths.cases} replace />

  const points = item.plan?.points ?? item.facts.map((_, fact) => ({ fact, line: "" }))
  const toggle = (fact: number) =>
    setSaid((current) =>
      current.includes(fact) ? current.filter((other) => other !== fact) : [...current, fact]
    )

  return (
    <main className="mx-auto flex min-h-svh w-full max-w-2xl flex-col gap-6 px-5 py-5">
      <header className="flex items-start justify-between gap-4">
        <h1 className="heading text-3xl break-words">{item.topic || t("caseTitle")}</h1>
        <Link
          to={paths.case(item.id, "do")}
          aria-label={t("back")}
          className="grid size-11 shrink-0 place-items-center rounded-full bg-secondary outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <RiCloseLine className="size-6" />
        </Link>
      </header>
      <dl className="grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-primary p-4 text-primary-foreground">
          <dt className="opacity-80">{t("cueAskFor")}</dt>
          <dd className="heading text-3xl break-words tabular-nums sm:text-4xl">
            {formatRupees(item.target)}
          </dd>
        </div>
        {item.limit !== null && (
          <div className="rounded-xl border p-4">
            <dt className="text-muted-foreground">
              {t(item.target > item.offer ? "cueNotBelow" : "cueNotAbove")}
            </dt>
            <dd className="heading text-3xl break-words tabular-nums sm:text-4xl">
              {formatRupees(item.limit)}
            </dd>
          </div>
        )}
      </dl>
      <ul className="flex flex-col gap-3">
        {points.map(({ fact, line }) => {
          const done = said.includes(fact)
          const Icon = done ? RiCheckboxFill : RiCheckboxBlankLine
          return (
            <li key={fact}>
              <button
                type="button"
                aria-pressed={done}
                onClick={() => toggle(fact)}
                className={cn(
                  "flex w-full gap-3 rounded-xl border p-4 text-start text-xl leading-relaxed outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  done && "text-muted-foreground line-through"
                )}
              >
                <Icon className={cn("mt-1 size-6 shrink-0", done && "text-gain")} />
                <span className="min-w-0">{line || item.facts[fact]}</span>
              </button>
            </li>
          )
        })}
      </ul>
      <section className="mt-auto rounded-xl bg-[#fff8f0] p-5">
        <h2 className="text-muted-foreground">{t("cueFreeze")}</h2>
        <p className="mt-1 text-2xl leading-relaxed">“{t("cueFreezeLine")}”</p>
      </section>
    </main>
  )
}
