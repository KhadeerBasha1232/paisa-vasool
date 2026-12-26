import { useEffect, useState } from "react"
import { toast } from "sonner"
import { ApiError } from "@/lib/api/api-error"
import { RiArrowRightLine, RiRestartLine } from "@remixicon/react"
import { PillButton } from "@/components/pill-button"
import { PillLink } from "@/components/pill-link"
import { SpeakOrType } from "@/components/speak-or-type"
import { ToolCard } from "@/components/tool-card"
import { ToolPage } from "@/components/tool-page"
import { useContent } from "@/hooks/use-content"
import { useLanguage } from "@/hooks/use-language"
import { useVoiceLevel } from "@/hooks/use-voice-level"
import { toolsApi } from "@/lib/api/tools-api"
import { audioPlayer } from "@/lib/audio-player"
import { formatExact } from "@/lib/format-rupees"
import { FindingCard } from "@/pages/protect/components/finding-card"
import { SavingsReceipt } from "@/pages/protect/components/savings-receipt"
import { usePreparedVoice } from "@/pages/protect/hooks/use-prepared-voice"
import { paths } from "@/routes/paths"
import type { CheckedBill } from "@/types/tools"

type Stage = "bill" | "talk" | "reply" | "receipt"

/** What the mechanic can say. `npm run pages` writes these from the server's files. */
type Lines = Record<"opening" | "push" | "deal", { text: string; audio_url: string }>

export default function DemoPage() {
  const { t, language } = useLanguage()
  const lines = useContent<Lines>("repair-demo")
  const { say, hush } = usePreparedVoice()
  const face = useVoiceLevel<HTMLDivElement>()
  const [stage, go] = useState<Stage>("bill")
  const [busy, setBusy] = useState(false)
  const [scripted, setScripted] = useState(false)
  const [said, setSaid] = useState("")
  const [miss, setMiss] = useState(false)

  // Wakes the server while the player reads the bill, so the first line is ready to play
  const openingUrl = lines?.opening.audio_url
  useEffect(() => {
    if (openingUrl) void fetch(openingUrl).catch(() => {})
  }, [openingUrl])

  const labour = { name: t("proofLabour"), amount: 1300, quantity: 1, rate: 1300 }
  const parts = { name: t("proofParts"), amount: 1900, quantity: 1, rate: 1900 }
  const last: CheckedBill = {
    items: [parts, labour],
    seller: "",
    charges: [],
    discount: 0,
    findings: [],
    total: 3200,
  }
  const first: CheckedBill & { total: number } = {
    ...last,
    items: [parts, labour, labour],
    total: 4500,
    findings: [{ kind: "twice", name: labour.name, amount: labour.amount }],
  }
  const suggestion = t("sayTwice", { name: labour.name })
  const steps: Stage[] = ["bill", "talk", "reply", "receipt"]
  const button = "h-auto min-h-12 py-2"

  function start() {
    if (!lines) return
    audioPlayer.unlock()
    void say(lines.opening.audio_url)
    audioPlayer.preload(lines.deal.audio_url)
    go("talk")
  }
  function agree() {
    if (lines) void say(lines.deal.audio_url)
    go("reply")
  }
  function example() {
    setScripted(true)
    setSaid(suggestion)
    agree()
  }
  async function send(words: string | Blob) {
    if (busy) return
    hush()
    setBusy(true)
    try {
      const answer = await toolsApi.repairDemo(words, language, AbortSignal.timeout(8000))
      setSaid(answer.said)
      setMiss(!answer.duplicate)
      if (answer.duplicate) agree()
      else if (lines) void say(lines.push.audio_url)
    } catch (error) {
      if (error instanceof ApiError && error.status === 422) {
        toast.error(t("notHeard"))
        return
      }
      example()
    } finally {
      setBusy(false)
    }
  }
  return (
    <ToolPage>
      <div ref={face}>
        <ToolCard
          character="repair"
          mood={stage === "receipt" ? "happy" : stage === "talk" ? "hurt" : "warm"}
          title={t("proofRepair")}
          text={t("proofSample")}
          privacy={stage === "talk" ? t("writePrivacy") : undefined}
        >
          <div className="flex w-full items-center gap-3 text-sm font-medium">
            {t("stepOf", { step: steps.indexOf(stage) + 1, total: steps.length })}
            <div aria-hidden className="flex flex-1 gap-1">
              {steps.map((step, i) => (
                <span
                  key={step}
                  className={
                    "h-1.5 flex-1 rounded-full " +
                    (i <= steps.indexOf(stage) ? "bg-saffron" : "bg-secondary")
                  }
                />
              ))}
            </div>
          </div>
          {stage === "bill" && (
            <>
              <div className="w-full divide-y rounded-xl border px-4">
                {first.items.map((row, i) => (
                  <div key={i} className="flex justify-between gap-2 py-3">
                    <span>{row.name}</span>
                    <span>{formatExact(row.amount)}</span>
                  </div>
                ))}
                <div className="flex justify-between gap-2 py-3 font-semibold">
                  {t("billTotal")}
                  <span>{formatExact(first.total)}</span>
                </div>
              </div>
              <h2 className="font-semibold">{t("billFindings", { count: 1 })}</h2>
              <ul className="w-full">
                <FindingCard finding={first.findings[0]} />
              </ul>
              <PillButton className={button} disabled={!lines} onClick={start}>
                {t("rehearseCall")}
                <RiArrowRightLine />
              </PillButton>
            </>
          )}
          {stage === "talk" && (
            <>
              {miss && (
                <p className="max-w-full self-end rounded-xl border p-3 wrap-anywhere">{said}</p>
              )}
              <p role="status" className="rounded-xl bg-secondary p-4 text-lg">
                {lines?.[miss ? "push" : "opening"].text}
              </p>
              <SpeakOrType
                key={said}
                label={t("typeHere")}
                placeholder={suggestion}
                submitText={t("send")}
                busyText={busy ? t("thinking") : null}
                maxLength={600}
                onSend={(words) => void send(words)}
              >
                <button
                  type="button"
                  className="text-start text-sm font-medium underline underline-offset-4"
                  disabled={busy}
                  onClick={example}
                >
                  {t("proofExample")} · {suggestion}
                </button>
              </SpeakOrType>
            </>
          )}
          {stage === "reply" && (
            <>
              <p className="text-sm font-medium text-muted-foreground">
                {scripted ? t("proofScript") : "Sarvam Prism"}
              </p>
              <p className="max-w-full self-end rounded-xl border p-3 wrap-anywhere">{said}</p>
              <p role="status" className="rounded-xl bg-secondary p-4 text-lg">
                {lines?.deal.text}
              </p>
              <PillButton
                className={button}
                onClick={() => {
                  hush()
                  go("receipt")
                }}
              >
                {t("proofLast")}
                <RiArrowRightLine />
              </PillButton>
            </>
          )}
          {stage === "receipt" && (
            <>
              <SavingsReceipt first={first} last={last} sample />
              <div className="flex flex-wrap gap-3">
                <PillLink className={button} to={paths.proof}>
                  {t("proofTitle")}
                  <RiArrowRightLine />
                </PillLink>
                <PillButton
                  className={button}
                  tone="light"
                  onClick={() => {
                    setMiss(false)
                    setSaid("")
                    setScripted(false)
                    go("bill")
                  }}
                >
                  <RiRestartLine />
                  {t("playAgain")}
                </PillButton>
              </div>
            </>
          )}
        </ToolCard>
      </div>
    </ToolPage>
  )
}
