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
import {
  nextCancelTurn,
  nothingKnown,
  years,
  type CancelEnding,
  type CancelLine,
} from "@/lib/cancel-trap"
import { formatRupees } from "@/lib/format-rupees"
import { PracticeAnswer } from "@/pages/protect/components/practice-answer"
import { useShortPractice } from "@/pages/protect/hooks/use-short-practice"
import { paths } from "@/routes/paths"
import type { CancelMove } from "@/types/tools"

const button = "h-auto min-h-11 py-2 text-sm"
const choices: { move: CancelMove; text: TextKey }[] = [
  { move: "later", text: "escAskLater" },
  { move: "commitment", text: "escAskLock" },
  { move: "fee", text: "escAskFee" },
  { move: "cancels", text: "escCancel" },
  { move: "accepts", text: "escAccept" },
]

/** A company tries to keep a subscriber. The offer looks better than it is over a whole year. */
export default function CancelPracticePage() {
  const { t, language } = useLanguage()
  const [started, setStarted] = useState(false)
  const [terms, setTerms] = useState(nothingKnown)
  const [ending, setEnding] = useState<CancelEnding | null>(null)
  const talk = useShortPractice<CancelLine, CancelMove>({
    topic: "cancel-trap",
    opening: "opening",
    next: "opening",
    understand: (words, signal) => toolsApi.cancelTrap(words, language, signal),
    onMoves: (moves) => {
      const next = nextCancelTurn(moves, terms)
      setTerms(next.terms)
      setEnding(next.ending)
      return next.line
    },
  })

  function start() {
    audioPlayer.unlock()
    setStarted(true)
    setTerms(nothingKnown)
    setEnding(null)
    talk.begin("opening")
  }

  const isTalking = started && !ending
  // Before the later price is known, a yearly figure would be a guess
  const yearIsKnown = terms.later || ending !== null
  const ways: { name: TextKey; cost: string; known: boolean }[] = [
    { name: "escKeep", cost: formatRupees(years.keep), known: true },
    {
      name: "escOffer",
      cost: yearIsKnown ? formatRupees(years.take) : t("escAskNow"),
      known: yearIsKnown,
    },
    { name: "escLeave", cost: formatRupees(0), known: true },
  ]

  return (
    <ToolPage>
      <ToolCard
        character="care"
        mood={ending === "kept" ? "happy" : ending ? "hurt" : "warm"}
        title={t("escTitle")}
        text={t("escText")}
        privacy={isTalking ? t("writePrivacy") : undefined}
      >
        <p className="text-sm font-medium text-muted-foreground">{t("escNote")}</p>
        {started && (
          <>
            {talk.said && (
              <p className="max-w-full self-end rounded-xl border p-3 wrap-anywhere">{talk.said}</p>
            )}
            <p role="status" className="rounded-xl bg-secondary p-4 text-lg">
              {talk.text}
            </p>
          </>
        )}
        {ending && (
          <div role="status" className="flex w-full flex-col gap-2 leading-relaxed">
            <p className="border-s-2 border-gain ps-3 text-lg font-medium">
              {ending === "kept"
                ? t("escTook", { amount: formatRupees(years.keep - years.take) })
                : t("escDone")}
            </p>
            {ending === "kept" && !terms.later && <p>{t("escBlind")}</p>}
          </div>
        )}
        {started && (
          <section className="w-full">
            <h2 className="font-semibold">{t("escYear")}</h2>
            <dl className="mt-2 divide-y rounded-xl border px-4">
              {ways.map(({ name, cost, known }) => (
                <div key={name} className="flex items-baseline justify-between gap-4 py-2.5">
                  <dt className="min-w-0">{t(name)}</dt>
                  <dd
                    className={
                      known ? "font-semibold tabular-nums" : "text-end text-sm text-[#b84a00]"
                    }
                  >
                    {cost}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        )}
        {!started && (
          <PillButton disabled={!talk.ready} onClick={start}>
            {t("rehearseCall")} <RiArrowRightLine />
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
            <PillLink className={button} tone="light" to={paths.savings}>
              {t("savingsTitle")} <RiArrowRightLine />
            </PillLink>
          </div>
        )}
        {started && <UnderTheHood steps={talk.steps} />}
      </ToolCard>
    </ToolPage>
  )
}
