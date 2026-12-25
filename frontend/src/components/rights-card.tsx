import { RiExternalLinkLine, RiMapPinLine } from "@remixicon/react"

import { useLanguage } from "@/hooks/use-language"
import {
  RIGHTS_CHECKED,
  rightsSources,
  type RightsCardId,
  type RightsCardText,
} from "@/lib/rights"

export interface RightsCardProps {
  id: RightsCardId
  text: RightsCardText
  /** Starts with the answer showing */
  open?: boolean
}

/** One right: a plain answer, a line to say, where to go and the official page. */
export function RightsCard({ id, text, open = false }: RightsCardProps) {
  const { t, language } = useLanguage()
  const checked = new Date(RIGHTS_CHECKED).toLocaleDateString(language.replace("od-", "or-"), {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
  return (
    <details
      id={id}
      open={open}
      className="group scroll-mt-24 rounded-xl border bg-card transition-colors open:border-saffron/40"
    >
      <summary className="cursor-pointer rounded-xl p-4 text-lg leading-snug font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
        {text.title}
      </summary>
      <div className="flex flex-col gap-3 px-4 pb-4">
        <p className="leading-relaxed">{text.answer}</p>
        <p className="border-s-2 border-gain ps-3 leading-relaxed">
          <span className="block text-sm text-muted-foreground">{t("rightsSay")}</span>“{text.say}”
        </p>
        <p className="flex gap-2 leading-relaxed">
          <RiMapPinLine className="mt-0.5 size-5 shrink-0 text-saffron" />
          <span className="min-w-0">
            <span className="block text-sm text-muted-foreground">{t("rightsWhere")}</span>
            {text.where}
          </span>
        </p>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <a
            href={rightsSources[id]}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 font-medium underline underline-offset-4"
          >
            {t("rightsSource")} <RiExternalLinkLine className="size-4" />
          </a>
          <span className="text-muted-foreground">{t("rightsChecked", { date: checked })}</span>
        </p>
      </div>
    </details>
  )
}
