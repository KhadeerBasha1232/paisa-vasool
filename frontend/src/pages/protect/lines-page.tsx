import { useState } from "react"
import { RiArrowRightLine, RiVolumeUpLine } from "@remixicon/react"

import { LanguageField } from "@/components/language-field"
import { PillLink } from "@/components/pill-link"
import { ToolCard } from "@/components/tool-card"
import { ToolPage } from "@/components/tool-page"
import { useContent, useContentIn } from "@/hooks/use-content"
import { useLanguage } from "@/hooks/use-language"
import { usePlayLine } from "@/hooks/use-play-line"
import { pageLanguage } from "@/lib/languages"
import { useOtherLanguage } from "@/lib/other-language"
import { cn } from "@/lib/utils"
import { paths } from "@/routes/paths"
import type { PreparedLine } from "@/types/tools"

type Lines = Record<string, PreparedLine>

const keys = [
  "how_much",
  "included",
  "too_much",
  "other_shop",
  "meter",
  "charge",
  "bill",
  "writing",
  "think",
]

/** Nine money lines the phone says for you. Every line was written and is recorded only once. */
export default function LinesPage() {
  const { t, language } = useLanguage()
  const [theirs, setTheirs] = useOtherLanguage(language)
  const mine = useContent<Lines>("pocket")
  const lines = useContentIn<Lines>("pocket", theirs)
  const say = usePlayLine()
  const [open, setOpen] = useState<string | null>(null)

  return (
    <ToolPage>
      <ToolCard character="caterer" mood="warm" title={t("linesTitle")} text={t("linesText")}>
        <LanguageField
          label={t("familyLanguage")}
          value={theirs}
          except={language}
          onChange={setTheirs}
        />
        {mine && lines && (
          <ul className="flex w-full flex-col gap-3">
            {keys.map((key) => (
              <li key={key}>
                <button
                  type="button"
                  aria-expanded={open === key}
                  onClick={() => {
                    setOpen(key)
                    say(lines[key].audio_url)
                  }}
                  className={cn(
                    "flex w-full items-start gap-3 rounded-xl border p-4 text-start transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                    open === key
                      ? "border-saffron/40 bg-[#fff8f0]"
                      : "bg-card hover:border-primary/25"
                  )}
                >
                  <RiVolumeUpLine className="mt-0.5 size-5.5 shrink-0 text-saffron" />
                  <span className="min-w-0">
                    <span className="block text-lg leading-snug font-medium">{mine[key].text}</span>
                    <span
                      lang={pageLanguage(theirs)}
                      className={cn(
                        "mt-1.5 block leading-snug break-words",
                        open === key ? "heading text-3xl" : "text-muted-foreground"
                      )}
                    >
                      {lines[key].text}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <PillLink to={paths.talk} className="h-auto min-h-12 py-2">
          {t("talkTitle")} <RiArrowRightLine />
        </PillLink>
        <PillLink to={paths.catchPrice} tone="light" className="h-auto min-h-12 py-2">
          {t("earTitle")} <RiArrowRightLine />
        </PillLink>
      </ToolCard>
    </ToolPage>
  )
}
