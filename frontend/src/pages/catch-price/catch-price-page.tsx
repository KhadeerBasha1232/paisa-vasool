import { useState } from "react"
import { RiArrowRightLine, RiRestartLine, RiVolumeUpLine } from "@remixicon/react"

import { LanguageField } from "@/components/language-field"
import { PillButton } from "@/components/pill-button"
import { ToolCard } from "@/components/tool-card"
import { ToolPage } from "@/components/tool-page"
import { useContentIn } from "@/hooks/use-content"
import { useLanguage } from "@/hooks/use-language"
import { usePlayLine } from "@/hooks/use-play-line"
import { formatRupees } from "@/lib/format-rupees"
import { pageLanguage } from "@/lib/languages"
import { useOtherLanguage } from "@/lib/other-language"
import { newEarRound } from "@/lib/price-ear"
import { cn } from "@/lib/utils"
import type { PreparedLine } from "@/types/tools"

/** Hear a price the way people really say it, such as "dhai hazaar", and pick the number. */
export default function CatchPricePage() {
  const { t, language } = useLanguage()
  const [theirs, setTheirs] = useOtherLanguage(language)
  const lines = useContentIn<Record<string, PreparedLine>>("prices", theirs)
  const play = usePlayLine()
  const [round, setRound] = useState(newEarRound)
  const [place, setPlace] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [right, setRight] = useState(0)
  const question = round.at(place)

  const again = () => {
    setRound(newEarRound())
    setPlace(0)
    setPicked(null)
    setRight(0)
  }
  const next = () => {
    const after = round.at(place + 1)
    setPlace(place + 1)
    setPicked(null)
    if (after && lines) play(lines[after.key].audio_url)
  }

  return (
    <ToolPage>
      <ToolCard character="auto" mood="happy" title={t("earTitle")} text={t("earText")}>
        <LanguageField
          label={t("familyLanguage")}
          value={theirs}
          except={language}
          onChange={(code) => {
            setTheirs(code)
            again()
          }}
        />
        {lines && question && (
          <div className="flex w-full flex-col items-center gap-4 border-t pt-5 text-center">
            <p className="text-sm text-muted-foreground tabular-nums">
              {place + 1} / {round.length}
            </p>
            <PillButton
              className="min-h-14 px-8 text-lg"
              onClick={() => play(lines[question.key].audio_url)}
            >
              <RiVolumeUpLine /> {t("earPlay")}
            </PillButton>
            <p className="font-medium">{t("earPick")}</p>
            <div className="grid w-full grid-cols-2 gap-3">
              {question.choices.map((choice) => (
                <button
                  key={choice}
                  type="button"
                  disabled={picked !== null}
                  onClick={() => {
                    setPicked(choice)
                    if (choice === question.amount) setRight(right + 1)
                  }}
                  className={cn(
                    "min-h-14 rounded-xl border bg-card text-xl font-semibold tabular-nums transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 enabled:hover:border-primary/25",
                    picked !== null &&
                      choice === question.amount &&
                      "border-gain bg-gain/10 text-gain",
                    picked === choice &&
                      choice !== question.amount &&
                      "border-destructive bg-destructive/10 text-destructive"
                  )}
                >
                  {formatRupees(choice)}
                </button>
              ))}
            </div>
            {picked !== null && (
              <div role="status" className="flex animate-rise-in flex-col items-center gap-3">
                <p className="text-lg">
                  {t(picked === question.amount ? "earRight" : "earWrong", {
                    amount: formatRupees(question.amount),
                  })}
                </p>
                <p className="heading text-3xl" lang={pageLanguage(theirs)}>
                  “{lines[question.key].text}”
                </p>
                <PillButton onClick={next}>
                  {t("quickNext")} <RiArrowRightLine />
                </PillButton>
              </div>
            )}
          </div>
        )}
        {!question && (
          <div
            role="status"
            className="flex w-full animate-rise-in flex-col items-center gap-4 border-t pt-5 text-center"
          >
            <p className="heading text-3xl">
              {t("earScore", { count: right, total: round.length })}
            </p>
            <PillButton onClick={again}>
              <RiRestartLine /> {t("playAgain")}
            </PillButton>
          </div>
        )}
      </ToolCard>
    </ToolPage>
  )
}
