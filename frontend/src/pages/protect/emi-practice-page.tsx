import { useEffect, useState } from "react"
import { RiArrowRightLine, RiRefreshLine, RiRestartLine } from "@remixicon/react"
import { toast } from "sonner"

import { PillButton } from "@/components/pill-button"
import { PillLink } from "@/components/pill-link"
import { SpeakOrType } from "@/components/speak-or-type"
import { ToolCard } from "@/components/tool-card"
import { ToolPage } from "@/components/tool-page"
import { UnderTheHood } from "@/components/under-the-hood"
import { useContent } from "@/hooks/use-content"
import { useLanguage, type TextKey } from "@/hooks/use-language"
import { ApiError } from "@/lib/api/api-error"
import { toolsApi } from "@/lib/api/tools-api"
import { audioPlayer } from "@/lib/audio-player"
import {
  nextTrapTurn,
  totals,
  type TrapEnding,
  type TrapLine,
} from "@/lib/emi-trap"
import { formatRupees } from "@/lib/format-rupees"
import { toolErrorKey } from "@/lib/tool-error"
import { PlanTable } from "@/pages/protect/components/plan-table"
import { usePreparedVoice } from "@/pages/protect/hooks/use-prepared-voice"
import { paths } from "@/routes/paths"
import type { WorkStep } from "@/types/steps"
import type { TrapMove } from "@/types/tools"

type Lines = Record<TrapLine, { text: string; audio_url: string }>

const RULES: WorkStep = { service: "rules", ms: null, ok: true }
const button = "h-auto min-h-11 py-2 text-sm"
const answers: { move: TrapMove; text: TextKey }[] = [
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
  const lines = useContent<Lines>("emi-trap")
  const { say, hush, heard } = usePreparedVoice()
  const [started, setStarted] = useState(false)
  const [line, setLine] = useState<TrapLine>("opening")
  const [known, setKnown] = useState(false)
  const [ending, setEnding] = useState<TrapEnding | null>(null)
  const [said, setSaid] = useState("")
  const [turn, setTurn] = useState(0)
  const [busy, setBusy] = useState(false)
  const [steps, setSteps] = useState<WorkStep[]>([])
  const [lost, setLost] = useState<{ words: string | Blob; why: string } | null>(null)

  // Wakes the server while the player reads the first offer
  const switchUrl = lines?.switch.audio_url
  useEffect(() => {
    if (switchUrl) void fetch(switchUrl).catch(() => {})
  }, [switchUrl])

  const spoken: WorkStep[] =
    lines && heard === lines[line].audio_url ? [{ service: "prepared", ms: null, ok: true }] : []

  function speak(name: TrapLine) {
    setLine(name)
    if (lines) void say(lines[name].audio_url)
  }

  function start() {
    audioPlayer.unlock()
    setStarted(true)
    setKnown(false)
    setEnding(null)
    setSaid("")
    setSteps([])
    setLost(null)
    speak("switch")
  }

  function answer(moves: TrapMove[], words: string, work: WorkStep[]) {
    const next = nextTrapTurn(moves, known)
    setLost(null)
    setSaid(words)
    setTurn((count) => count + 1)
    setSteps([...work, RULES])
    setKnown(next.known)
    setEnding(next.ending)
    speak(next.line)
  }

  async function send(words: string | Blob) {
    if (busy || !words) return
    hush()
    setBusy(true)
    setLost(null)
    try {
      const result = await toolsApi.emiTrap(words, language, AbortSignal.timeout(12_000))
      answer(result.moves, result.said, result.steps)
    } catch (error) {
      if (error instanceof ApiError && error.status === 422) {
        toast.error(t("notHeard"))
        return
      }
      const isLimit = error instanceof ApiError && [403, 429].includes(error.status)
      const why = typeof words === "string" ? t("demoLost") : t("demoLostVoice")
      setLost({ words, why: isLimit ? t(toolErrorKey(error)) : why })
    } finally {
      setBusy(false)
    }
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
        {said && (
          <p className="max-w-full self-end rounded-xl border p-3 wrap-anywhere">{said}</p>
        )}
        <p role="status" className="rounded-xl bg-secondary p-4 text-lg">
          {lines?.[line].text}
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
          <PillButton disabled={!lines} onClick={start}>
            {t("trapStart")} <RiArrowRightLine />
          </PillButton>
        )}

        {isTalking && (
          <>
            {lost && (
              <div
                role="alert"
                className="flex w-full flex-col items-start gap-3 rounded-xl border border-saffron/40 bg-[#fff6ec] p-4"
              >
                <p>{lost.why}</p>
                <PillButton className={button} onClick={() => void send(lost.words)}>
                  <RiRefreshLine /> {t("tryAgain")}
                </PillButton>
              </div>
            )}
            <SpeakOrType
              key={turn}
              label={t("typeHere")}
              placeholder=""
              submitText={t("send")}
              busyText={busy ? t("thinking") : null}
              maxLength={600}
              onSend={(words) => void send(words)}
            >
              <div className="flex flex-wrap gap-2">
                {answers.map(({ move, text }) => (
                  <PillButton
                    key={move}
                    type="button"
                    tone="light"
                    className={button}
                    disabled={busy}
                    onClick={() =>
                      answer([move], t(text), [{ service: "scripted", ms: null, ok: true }])
                    }
                  >
                    {t(text)}
                  </PillButton>
                ))}
              </div>
            </SpeakOrType>
          </>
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
        {started && <UnderTheHood steps={[...steps, ...spoken]} />}
      </ToolCard>
    </ToolPage>
  )
}
