import { useState } from "react"
import {
  RiHand,
  RiPhoneFill,
  RiRefreshLine,
  RiSearchEyeLine,
  RiShieldCheckLine,
  RiTimeLine,
} from "@remixicon/react"

import { PillButton } from "@/components/pill-button"
import { PillLink } from "@/components/pill-link"
import { ToolCard } from "@/components/tool-card"
import { ToolPage } from "@/components/tool-page"
import { useLanguage, type TextKey } from "@/hooks/use-language"
import { pillClass } from "@/lib/pill-class"
import { cn } from "@/lib/utils"
import { paths } from "@/routes/paths"

const questions: TextKey[] = ["pause1", "pause2", "pause3", "pause4"]

type Verdict = "stop" | "wait" | "ok"

/** Pressure or a request for a secret always means stop, whatever the other answers are. */
function decide([theyCame, rushed, calledBack, secret]: boolean[]): Verdict {
  if (rushed || secret) return "stop"
  return theyCame && !calledBack ? "wait" : "ok"
}

const verdicts = {
  stop: { icon: RiHand, title: "pauseStop", text: "pauseStopText", look: "bg-[#ffe3da]" },
  wait: { icon: RiTimeLine, title: "pauseWait", text: "pauseWaitText", look: "bg-[#fff3d6]" },
  ok: { icon: RiShieldCheckLine, title: "pauseOk", text: "pauseOkText", look: "bg-secondary" },
} as const

/** Four questions before sending money. Nothing leaves the device. */
export default function PausePage() {
  const { t } = useLanguage()
  const [answers, setAnswers] = useState<boolean[]>([])
  const done = answers.length === questions.length
  const verdict = verdicts[decide(answers)]

  return (
    <ToolPage>
      <ToolCard
        character="care"
        mood={done ? "happy" : "warm"}
        title={t("tilePause")}
        text={t("pauseText")}
      >
        {!done ? (
          <div key={answers.length} className="flex w-full animate-rise-in flex-col gap-5">
            <p className="text-sm text-muted-foreground">
              {t("stepOf", { step: answers.length + 1, total: questions.length })}
            </p>
            <h2 className="text-2xl leading-snug">{t(questions[answers.length])}</h2>
            <div className="grid grid-cols-2 gap-3">
              <PillButton
                className="min-h-14 text-lg"
                onClick={() => setAnswers([...answers, true])}
              >
                {t("yes")}
              </PillButton>
              <PillButton
                tone="light"
                className="min-h-14 text-lg"
                onClick={() => setAnswers([...answers, false])}
              >
                {t("no")}
              </PillButton>
            </div>
          </div>
        ) : (
          <div role="status" className="flex w-full animate-rise-in flex-col gap-4">
            <div className={cn("flex gap-3 rounded-xl p-5", verdict.look)}>
              <verdict.icon className="mt-0.5 size-7 shrink-0" />
              <div className="min-w-0">
                <h2 className="text-2xl font-semibold">{t(verdict.title)}</h2>
                <p className="mt-1.5 text-lg leading-relaxed">{t(verdict.text)}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              {verdict === verdicts.stop && (
                <a href="tel:1930" className={pillClass("danger")}>
                  <RiPhoneFill /> 1930
                </a>
              )}
              <PillLink to={paths.scamCheck}>
                <RiSearchEyeLine /> {t("pauseCheck")}
              </PillLink>
              <PillButton tone="light" onClick={() => setAnswers([])}>
                <RiRefreshLine /> {t("pauseAgain")}
              </PillButton>
            </div>
          </div>
        )}
      </ToolCard>
    </ToolPage>
  )
}
