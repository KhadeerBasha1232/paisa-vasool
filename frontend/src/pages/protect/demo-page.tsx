import { useEffect, useRef, useState } from "react"
import {
  RiArrowRightLine,
  RiPhoneLine,
  RiRefreshLine,
  RiRestartLine,
  RiShuffleLine,
  RiVolumeUpLine,
} from "@remixicon/react"
import { useLocation } from "react-router"
import { toast } from "sonner"

import { PillButton } from "@/components/pill-button"
import { PillLink } from "@/components/pill-link"
import { RupeeInput } from "@/components/rupee-input"
import { SpeakOrType } from "@/components/speak-or-type"
import { ToolCard } from "@/components/tool-card"
import { ToolPage } from "@/components/tool-page"
import { Label } from "@/components/ui/label"
import { UnderTheHood } from "@/components/under-the-hood"
import { useCheckTexts } from "@/hooks/use-check-texts"
import { useContent } from "@/hooks/use-content"
import { useLanguage } from "@/hooks/use-language"
import { useVoiceLevel } from "@/hooks/use-voice-level"
import { ApiError } from "@/lib/api/api-error"
import { toolsApi } from "@/lib/api/tools-api"
import { audioPlayer } from "@/lib/audio-player"
import { formatExact, formatRupees } from "@/lib/format-rupees"
import {
  DEFAULT_FEE,
  MAX_MISSES,
  firstBill,
  LABOUR,
  lastBill,
  nextStage,
  type DemoMove,
  type DemoStage,
  type Repair,
} from "@/lib/repair-demo"
import { toolErrorKey } from "@/lib/tool-error"
import { BluffCheck } from "@/pages/protect/components/checks/bluff-check"
import { FeeCeiling } from "@/pages/protect/components/checks/fee-ceiling"
import { FindingCard } from "@/pages/protect/components/finding-card"
import { LiveRound } from "@/pages/protect/components/live-round"
import { SavingsReceipt } from "@/pages/protect/components/savings-receipt"
import { usePreparedVoice } from "@/pages/protect/hooks/use-prepared-voice"
import { paths } from "@/routes/paths"
import type { WorkStep } from "@/types/steps"

/** What the mechanic can say. `npm run pages` writes these from the server's files. */
type LineName = "opening" | "push" | "ask" | "fee" | "stands" | "stop"
type Lines = Record<LineName, { text: string; audio_url: string }>

/** The bill is on screen while he talks, so both are the first step */
const stages: DemoStage[] = ["talk", "count", "reply", "receipt"]
const button = "h-auto min-h-12 py-2"
const SAMPLE: WorkStep = { service: "sample", ms: null, ok: true }
const RULES: WorkStep = { service: "rules", ms: null, ok: true }

export default function DemoPage() {
  const { t, language } = useLanguage()
  const c = useCheckTexts()
  const lines = useContent<Lines>("repair-demo")
  const { say, hush, heard } = usePreparedVoice()
  const face = useVoiceLevel<HTMLDivElement>()
  const answerBox = useRef<HTMLDivElement>(null)
  // The button on the homepage was already a tap, so he can start talking at once
  const starts = Boolean((useLocation().state as { start?: boolean } | null)?.start)
  const [stage, setStage] = useState<DemoStage>(starts ? "talk" : "bill")
  const [repair, setRepair] = useState<Repair>("one_job")
  const [line, setLine] = useState<LineName>("opening")
  const [cards, setCards] = useState(false)
  /** Turns that gave no reason to change anything */
  const [misses, setMisses] = useState(0)
  const [busy, setBusy] = useState(false)
  const [scripted, setScripted] = useState(false)
  const [said, setSaid] = useState("")
  const [fee, setFee] = useState<number | null>(DEFAULT_FEE)
  const [steps, setSteps] = useState<WorkStep[]>([])
  /** What didn't get through, and why, so it can be sent again */
  const [lost, setLost] = useState<{ words: string | Blob; why: string } | null>(null)

  // Wakes the server while the player reads the bill, so the first line is ready to play
  const openingUrl = lines?.opening.audio_url
  useEffect(() => {
    if (openingUrl && !starts) void fetch(openingUrl).catch(() => {})
  }, [openingUrl, starts])
  const greeted = useRef(false)
  useEffect(() => {
    if (!starts || !openingUrl || greeted.current) return
    greeted.current = true
    void say(openingUrl)
  }, [openingUrl, say, starts])

  const names = { parts: t("proofParts"), labour: t("proofLabour"), fee: t("demoFee") }
  const first = firstBill(names.parts, names.labour)
  const gaveUp = misses >= MAX_MISSES
  const last = gaveUp ? first : lastBill(repair, names, fee ?? 0)
  const net = first.total - last.total
  const suggestion = t("sayTwice", { name: names.labour })
  const isTalking = stage === "talk" || stage === "count"
  const jobs = repair === "two_jobs" ? [t("demoBrakes"), t("demoChain")] : [t("demoBrakes")]
  const spoken: WorkStep[] =
    lines && heard === lines[line].audio_url ? [{ service: "prepared", ms: null, ok: true }] : []

  function speak(name: LineName) {
    setLine(name)
    if (lines) void say(lines[name].audio_url)
  }

  function start() {
    audioPlayer.unlock()
    speak("opening")
    setStage("talk")
  }

  /** One turn has been understood. The rules decide what it changes. */
  function answer(move: DemoMove, work: WorkStep[]) {
    if (stage !== "talk" && stage !== "count") return
    const next = nextStage(stage, repair, move)
    setLost(null)
    setSteps([...work, RULES])
    if (next.showCards) setCards(true)
    if (stage === "talk" && next.stage === "talk") {
      setMisses(misses + 1)
      if (misses + 1 >= MAX_MISSES) {
        setStage("reply")
        speak("stop")
        return
      }
    }
    setStage(next.stage)
    if (next.stage === "reply") speak(repair === "two_jobs" ? "stands" : "fee")
    else speak(next.stage === "count" ? "ask" : "push")
  }

  function choose(move: DemoMove, words: string) {
    setSaid(words)
    answer(move, scripted ? [{ service: "scripted", ms: null, ok: true }] : [])
  }

  function example() {
    setScripted(true)
    setSaid(suggestion)
    answer("duplicate", [{ service: "scripted", ms: null, ok: true }])
  }

  async function send(words: string | Blob) {
    if (busy || (stage !== "talk" && stage !== "count")) return
    hush()
    setBusy(true)
    setLost(null)
    try {
      const limit = AbortSignal.timeout(12_000)
      const question = stage === "talk" ? "question" : "count"
      const result = await toolsApi.repairDemo(words, question, language, limit)
      setScripted(false)
      setSaid(result.said)
      answer(result.move, result.steps)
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

  function restart(next: Repair) {
    hush()
    setRepair(next)
    setCards(false)
    setMisses(0)
    setSaid("")
    setScripted(false)
    setSteps([])
    setLost(null)
    setFee(DEFAULT_FEE)
    setStage("bill")
  }

  const step = Math.max(0, stages.indexOf(stage))
  const bill = (
    <div className="w-full divide-y rounded-xl border px-4 text-sm sm:text-base">
      {first.items.map((row, index) => (
        <div key={index} className="flex justify-between gap-2 py-1">
          <span>{row.name}</span>
          <span>{formatExact(row.amount)}</span>
        </div>
      ))}
      <div className="flex justify-between gap-2 py-1 font-semibold">
        {t("billTotal")}
        <span>{formatExact(first.total)}</span>
      </div>
    </div>
  )
  const jobCards = cards && (
    <ul className="grid w-full grid-cols-1 gap-2 sm:grid-cols-2">
      {jobs.map((job, index) => (
        <li key={job} className="animate-rise-in rounded-xl border border-dashed bg-card p-3">
          <span className="block text-sm text-muted-foreground">
            {t("demoCard", { count: index + 1 })}
          </span>
          <span className="font-semibold">{job}</span> · {formatExact(LABOUR)}
        </li>
      ))}
    </ul>
  )

  return (
    <ToolPage>
      <div ref={face}>
        <ToolCard
          character="repair"
          mood={stage === "receipt" && !gaveUp ? "happy" : isTalking ? "hurt" : "warm"}
          title={t("proofRepair")}
          text={t("proofSample")}
          privacy={isTalking || stage === "receipt" ? t("writePrivacy") : undefined}
        >
          <div className="flex w-full items-center gap-3 text-sm font-medium">
            {t("stepOf", { step: step + 1, total: stages.length })}
            <div aria-hidden className="flex flex-1 gap-1">
              {stages.map((name, index) => (
                <span
                  key={name}
                  className={
                    "h-1.5 flex-1 rounded-full " +
                    (index <= step ? "bg-saffron" : "bg-secondary")
                  }
                />
              ))}
            </div>
          </div>

          {stage === "bill" && (
            <>
              <p className="rounded-xl bg-secondary p-4 text-lg">{lines?.opening.text}</p>
              <PillButton className={button} disabled={!lines} onClick={start}>
                <RiPhoneLine /> {t("startCall")}
              </PillButton>
              {bill}
              <h2 className="font-semibold">{t("billFindings", { count: 1 })}</h2>
              <ul className="w-full">
                <FindingCard finding={first.findings[0]} />
              </ul>
            </>
          )}

          {isTalking && (
            <>
              {said && (
                <p className="max-w-full self-end rounded-xl border p-3 wrap-anywhere">{said}</p>
              )}
              <div className="flex flex-col items-start gap-1 rounded-xl bg-secondary p-4">
                <p role="status" className="text-lg">
                  {lines?.[line].text}
                </p>
                <button
                  type="button"
                  className="flex items-center gap-1.5 rounded-sm py-1 text-sm font-medium outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                  onClick={() => {
                    audioPlayer.unlock()
                    speak(line)
                  }}
                >
                  <RiVolumeUpLine className="size-4.5" /> {t("coachHear")}
                </button>
              </div>
              {stage === "talk" && bill}
              {stage === "count" && (
                <>
                  <ul className="w-full divide-y rounded-xl border border-saffron/40 bg-[#fff6ec] px-4">
                    {[1, 2].map((count) => (
                      <li key={count} className="flex justify-between gap-2 py-2.5">
                        {names.labour} {count}
                        <span>{formatExact(LABOUR)}</span>
                      </li>
                    ))}
                  </ul>
                  {jobCards}
                  <p>{t("demoUnsure")}</p>
                  <div className="flex flex-wrap gap-3">
                    <PillButton
                      className={button}
                      disabled={busy}
                      onClick={() => choose("one", t("demoOne"))}
                    >
                      {t("demoOne")}
                    </PillButton>
                    <PillButton
                      className={button}
                      tone="light"
                      disabled={busy}
                      onClick={() => choose("two", t("demoTwo"))}
                    >
                      {t("demoTwo")}
                    </PillButton>
                    {!cards && (
                      <PillButton className={button} tone="light" onClick={() => setCards(true)}>
                        {t("demoCards")}
                      </PillButton>
                    )}
                  </div>
                </>
              )}
              {lost && (
                <div
                  role="alert"
                  className="flex w-full flex-col gap-3 rounded-xl border border-saffron/40 bg-[#fff6ec] p-4"
                >
                  <p>{lost.why}</p>
                  <div className="flex flex-wrap gap-3">
                    <PillButton className={button} onClick={() => void send(lost.words)}>
                      <RiRefreshLine /> {t("tryAgain")}
                    </PillButton>
                    <PillButton
                      className={button}
                      tone="light"
                      onClick={() => answerBox.current?.querySelector("textarea")?.focus()}
                    >
                      {t("typeInstead")}
                    </PillButton>
                  </div>
                </div>
              )}
              <div ref={answerBox} className="w-full">
                <SpeakOrType
 handsFree
                  key={stage + said}
                  label={t("typeHere")}
                  placeholder={stage === "talk" ? suggestion : t("demoOne")}
                  submitText={t("send")}
                  busyText={busy ? t("thinking") : null}
                  maxLength={600}
                  onSend={(words) => void send(words)}
                >
                  {stage === "talk" && (
                    <button
                      type="button"
                      className="text-start text-sm font-medium underline underline-offset-4"
                      disabled={busy}
                      onClick={example}
                    >
                      {t("demoScript")} · {suggestion}
                    </button>
                  )}
                </SpeakOrType>
              </div>
              <UnderTheHood steps={[...(steps.length ? steps : [SAMPLE]), ...spoken]} />
            </>
          )}

          {stage === "reply" && (
            <>
              {scripted && (
                <p className="text-sm font-medium text-muted-foreground">{t("proofScript")}</p>
              )}
              <p className="max-w-full self-end rounded-xl border p-3 wrap-anywhere">{said}</p>
              <p role="status" className="rounded-xl bg-secondary p-4 text-lg">
                {lines?.[line].text}
              </p>
              {jobCards}
              {repair === "one_job" && !gaveUp && <BluffCheck fee={DEFAULT_FEE} />}
              <PillButton
                className={button}
                onClick={() => {
                  hush()
                  setStage("receipt")
                }}
              >
                {t("proofLast")}
                <RiArrowRightLine />
              </PillButton>
              <UnderTheHood steps={[...steps, ...spoken]} />
            </>
          )}

          {stage === "receipt" && (
            <>
              {gaveUp ? (
                <p role="status" className="w-full rounded-xl bg-secondary p-4 leading-relaxed">
                  {t("demoNoReason")}
                </p>
              ) : repair === "one_job" ? (
                <div className="flex w-full flex-col gap-2 rounded-xl border border-saffron/40 bg-[#fff6ec] p-4">
                  <Label htmlFor="demo-fee" className="leading-relaxed">
                    {t("demoFee")} · {t("demoTryFee")}
                  </Label>
                  <RupeeInput id="demo-fee" value={fee} onChange={setFee} />
                  <p role="status" className="leading-relaxed" hidden={fee === null}>
                    {t(net < 0 ? "demoMore" : "demoNet", {
                      removed: formatRupees(LABOUR),
                      added: formatRupees(fee ?? 0),
                      net: formatRupees(Math.abs(net)),
                    })}
                  </p>
                  {fee ? (
                    <p className="border-s-2 border-gain ps-3 leading-relaxed">
                      <span className="block text-sm text-muted-foreground">{t("rightsSay")}</span>“
                      {t("demoAskFee")}”
                    </p>
                  ) : null}
                </div>
              ) : (
                <>
                  <p role="status" className="w-full rounded-xl bg-secondary p-4 leading-relaxed">
                    {t("demoStands")}
                  </p>
                  {jobCards}
                </>
              )}
              {!gaveUp && repair === "one_job" && <FeeCeiling fee={fee} />}
              {fee === null && !gaveUp && repair === "one_job" ? (
                <p role="status" className="w-full rounded-xl bg-secondary p-4">
                  {c("ceilBlank")}
                </p>
              ) : (
                <SavingsReceipt first={first} last={last} sample />
              )}
              <div className="flex flex-wrap gap-3">
                <PillButton
                  className={button}
                  onClick={() => restart(repair === "one_job" ? "two_jobs" : "one_job")}
                >
                  <RiShuffleLine />
                  {t("demoOther")}
                </PillButton>
                <PillButton className={button} tone="light" onClick={() => restart(repair)}>
                  <RiRestartLine />
                  {t("playAgain")}
                </PillButton>
                <PillLink className={button} tone="light" to={paths.proof}>
                  {t("proofTitle")}
                  <RiArrowRightLine />
                </PillLink>
              </div>
              <UnderTheHood steps={[SAMPLE, RULES]} />
              <LiveRound />
            </>
          )}
        </ToolCard>
      </div>
    </ToolPage>
  )
}
