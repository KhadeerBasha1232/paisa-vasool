import { RiExternalLinkLine } from "@remixicon/react"

import { useLanguage } from "@/hooks/use-language"
import type { ResearchBrief } from "@/types/case"

export interface PageNoteProps {
  page?: ResearchBrief["sources"][number]
}

/** The official page behind a line, or a plain warning that there is none. */
export function PageNote({ page }: PageNoteProps) {
  const { t } = useLanguage()
  if (!page) {
    return <p className="mt-2 text-sm font-medium text-[#b84a00]">{t("researchNoPage")}</p>
  }
  return (
    <a
      href={page.url}
      target="_blank"
      rel="noreferrer"
      className="mt-1 flex w-fit max-w-full gap-1.5 text-sm leading-snug underline underline-offset-4"
    >
      <RiExternalLinkLine className="mt-0.5 size-4 shrink-0" />
      <span className="min-w-0 break-words">{page.title}</span>
    </a>
  )
}
