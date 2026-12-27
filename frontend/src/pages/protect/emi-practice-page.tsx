import { useState } from "react"
import { RiArrowRightLine, RiRestartLine } from "@remixicon/react"

import { PillButton } from "@/components/pill-button"
import { PillLink } from "@/components/pill-link"
import { ToolCard } from "@/components/tool-card"
import { ToolPage } from "@/components/tool-page"
import { UnderTheHood } from "@/components/under-the-hood"
import { useLanguage, type TextKey } from "@/hooks/use-language"
import { toolsApi } from "@/lib/api/tools-api"
import { audioPlayer } from "@/lib/audio-player"
import { nextTrapTurn, totals, type TrapEnding, type TrapLine } from "@/lib/emi-trap"
import { formatRupees } from "@/lib/format-rupees"
import { PlanTable } from "@/pages/protect/components/plan-table"
import { PracticeAnswer } from "@/pages/protect/components/practice-answer"
import { useShortPractice } from "@/pages/protect/hooks/use-short-practice"
import { paths } from "@/routes/paths"
import type { TrapMove } from "@/types/tools"

const button = "h-auto min-h-11 py-2 text-sm"
const choices: { move: TrapMove; text: TextKey }[] = [
  { move: "months", text: "trapAskMonths" },
  { move: "written", text: "trapAskWritten" },
  { move: "shorter", text: "trapShorter" },
  { move: "declines", text: "trapNo" },
  { move: "accepts", text: "trapYes" },
]
const endings: Record<TrapEnding, TextKey> = {
  walked: "trapWalked",
  back: "trapBack",
  bought: "trapBought",
}

/** A salesperson swaps a short plan for a longer one. Asking for how long gives it away. */
export default function EmiPracticePage() {
  const { t, language } = useLanguage()
  const [started, setStarted] = useState(false)
  const [known, setKnown] = useState(false)
  const [ending, setEnding] = useState<TrapEnding | null>(null)
  const talk = useShortPractice<TrapLine, TrapMove>({
    topic: "emi-trap",
    opening: "opening",
    next: "switch",
    understand: (words, signal) => toolsApi.emiTrap(words, language, signal),
    onMoves: (moves) => {
      const next = nextTrapTurn(moves, known)
      setKnown(next.known)
      setEnding(next.ending)
      return next.line
    },
  })

  function start() {
    audioPlayer.unlock()
    setStarted(true)
    setKnown(false)
    setEnding(null)
    talk.begin("switch")
  }

  const isTalking = started && !ending
  return (
    <ToolPage>
      <ToolCard
        character="swap"
        mood={ending === "walked" ? "hurt" : ending ? "happy" : "warm"}
        title={t("trapTitle")}
        text={t("trapText")}
        privacy={isTalking ? t("writePrivacy") : undefined}
      >
        <p className="text-sm font-medium text-muted-foreground">{t("trapPractice")}</p>
        {talk.said && (
          <p className="max-w-full self-end rounded-xl border p-3 wrap-anywhere">{talk.said}</p>
        )}
        <p role="status" className="rounded-xl bg-secondary p-4 text-lg">
          {talk.text}
        </p>
        {ending && (
          <div role="status" className="flex w-full flex-col gap-2 leading-relaxed">
            <p
              className={
                "border-s-2 ps-3 text-lg font-medium " +
                (ending === "bought" ? "border-saffron" : "border-gain")
              }
            >
              {t(endings[ending])}
            </p>
            {!known && <p>{t("trapBlind")}</p>}
          </div>
        )}
        <PlanTable second={started} known={known || ending !== null} />
        {started && (known || ending) && (
          <p role="status" className="heading text-2xl text-[#b84a00]">
            {t("trapMore", { amount: formatRupees(totals.second - totals.first) })}
          </p>
        )}
        {!started && (
          <PillButton disabled={!talk.ready} onClick={start}>
            {t("trapStart")} <RiArrowRightLine />
          </PillButton>
        )}
        {isTalking && (
          <PracticeAnswer
            turn={talk.turn}
            busy={talk.busy}
            lost={talk.lost}
            choices={choices}
            onSend={talk.send}
            onChoose={talk.choose}
          />
        )}
        {ending && (
          <div className="flex flex-wrap gap-3">
            <PillButton className={button} onClick={start}>
              <RiRestartLine /> {t("playAgain")}
            </PillButton>
            <PillLink className={button} tone="light" to={paths.emi}>
              {t("tileEmi")} <RiArrowRightLine />
            </PillLink>
          </div>
        )}
        {started && <UnderTheHood steps={talk.steps} />}
      </ToolCard>
    </ToolPage>
  )
}
