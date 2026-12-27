import { useEffect, useState } from "react"
import { RiExternalLinkLine, RiFolder3Line, RiLoader4Line, RiSearchEyeLine } from "@remixicon/react"
import { toast } from "sonner"

import { PillButton } from "@/components/pill-button"
import { useLanguage } from "@/hooks/use-language"
import { caseApi } from "@/lib/api/case-api"
import { cases, type ReadyCase } from "@/lib/cases"
import { toolErrorKey } from "@/lib/tool-error"
import { PageNote } from "@/pages/case/components/page-note"

const ASK_AGAIN_MS = 3000

/** What official websites say about this kind of problem, looked up by a Sarvam agent. */
export function CaseResearch({ item }: { item: ReadyCase }) {
  const { t, language } = useLanguage()
  const [busy, setBusy] = useState(false)
  const { id, role, rights, research } = item
  const brief = research?.language === language ? research : null
  const pageOf = (url?: string | null) => brief?.sources.find((source) => source.url === url)
  const steps = (brief?.steps ?? []).map((text, place) => ({
    text,
    page: pageOf(brief?.step_sources?.[place]),
  }))
  const backed = steps.filter(({ page }) => page)
  const others = steps.filter(({ page }) => !page)
  // Only the kind of problem leaves the device. The closest rights card names it best
  const problem = rights?.[0] ?? `role_${role}`

  useEffect(() => {
    if (!busy) return
    let left = false
    let timer: ReturnType<typeof setTimeout>
    const ask = async () => {
      try {
        const { brief: found } = await caseApi.research(problem, language)
        if (left) return
        if (found) {
          cases.update(id, { research: { ...found, language } })
          setBusy(false)
        } else {
          timer = setTimeout(() => void ask(), ASK_AGAIN_MS)
        }
      } catch (error) {
        if (left) return
        toast.error(t(toolErrorKey(error)))
        setBusy(false)
      }
    }
    void ask()
    return () => {
      left = true
      clearTimeout(timer)
    }
  }, [busy, id, language, problem, t])

  return (
    <section className="flex flex-col gap-3">
      <h2 className="heading text-2xl">{t("researchTitle")}</h2>
      {!brief && (
        <div className="flex flex-col items-start gap-4 rounded-xl border bg-card p-4">
          <p className="leading-relaxed text-muted-foreground" role="status">
            {t(busy ? "researching" : "researchText")}
          </p>
          <PillButton tone="light" disabled={busy} onClick={() => setBusy(true)}>
            {busy ? <RiLoader4Line className="animate-spin" /> : <RiSearchEyeLine />}{" "}
            {t("researchButton")}
          </PillButton>
        </div>
      )}
      {brief && (
        <div className="flex animate-rise-in flex-col gap-5 rounded-xl border bg-card p-4 sm:p-5">
          <div>
            <p className="text-lg leading-relaxed break-words">{brief.summary}</p>
            <PageNote page={pageOf(brief.summary_source)} />
          </div>
          {backed.length > 0 && (
            <div>
              <h3 className="font-semibold">{t("researchSteps")}</h3>
              <ol className="mt-2 flex list-decimal flex-col gap-3 ps-5 leading-relaxed marker:text-[#b84a00]">
                {backed.map(({ text, page }) => (
                  <li key={text} className="break-words">
                    {text}
                    <PageNote page={page} />
                  </li>
                ))}
              </ol>
            </div>
          )}
          {others.length > 0 && (
            <div className="rounded-lg bg-secondary p-4">
              <h3 className="font-semibold">{t("researchOther")}</h3>
              <ul className="mt-2 flex list-disc flex-col gap-2 ps-5 leading-relaxed">
                {others.map(({ text }) => (
                  <li key={text} className="break-words">
                    {text}
                  </li>
                ))}
              </ul>
              <PageNote />
            </div>
          )}
          {brief.papers.length > 0 && (
            <div>
              <h3 className="font-semibold">{t("researchPapers")}</h3>
              <ul className="mt-2 flex flex-col gap-2 leading-relaxed">
                {brief.papers.map((paper) => (
                  <li key={paper} className="flex gap-2.5">
                    <RiFolder3Line className="mt-0.5 size-5 shrink-0 text-saffron" />
                    <span className="min-w-0 break-words">{paper}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div>
            <h3 className="font-semibold">{t("researchSources")}</h3>
            <ul className="mt-2 flex flex-col gap-2">
              {brief.sources.map(({ url, title }) => (
                <li key={url}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex gap-2 leading-snug font-medium underline underline-offset-4"
                  >
                    <RiExternalLinkLine className="mt-0.5 size-4.5 shrink-0" />
                    <span className="min-w-0 break-words">{title}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {t("researchNote")} {t("rightsChecked", { date: brief.checked })}
          </p>
        </div>
      )}
    </section>
  )
}
