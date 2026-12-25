import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react"
import {
  RiCheckDoubleLine,
  RiHeadphoneLine,
  RiMicFill,
  RiPauseFill,
  RiPlayFill,
  RiPriceTag3Line,
  RiQuillPenLine,
  RiScales3Line,
  RiVolumeUpFill,
  type RemixiconComponentType,
} from "@remixicon/react"

import { CharacterAvatar } from "@/components/characters/character-avatar"
import { backgrounds } from "@/components/characters/looks"
import { useLanguage, type TextKey } from "@/hooks/use-language"
import { formatRupees } from "@/lib/format-rupees"
import { cn } from "@/lib/utils"
import { RollingOffer } from "@/components/rolling-offer"
import { SoundWave } from "@/components/sound-wave"

interface Step {
  icon: RemixiconComponentType
  /** Who does this part. Only one step moves money, and it is plain code */
  by: "you" | "sarvam" | "code"
  tool: string
  title: TextKey
  text: TextKey
}

const steps: Step[] = [
  { icon: RiMicFill, by: "you", tool: "", title: "flow1", text: "flow1Text" },
  { icon: RiHeadphoneLine, by: "sarvam", tool: "Saaras v4", title: "flow2", text: "flow2Text" },
  { icon: RiPriceTag3Line, by: "sarvam", tool: "Sarvam 105B", title: "flow3", text: "flow3Text" },
  { icon: RiScales3Line, by: "code", tool: "", title: "flow4", text: "flow4Text" },
  { icon: RiQuillPenLine, by: "sarvam", tool: "Sarvam 105B", title: "flow5", text: "flow5Text" },
  { icon: RiCheckDoubleLine, by: "code", tool: "", title: "flow6", text: "flow6Text" },
  { icon: RiVolumeUpFill, by: "sarvam", tool: "Bulbul v4", title: "flow7", text: "flow7Text" },
]

const badge: Record<Step["by"], { text: TextKey; className: string }> = {
  you: { text: "you", className: "bg-primary text-primary-foreground" },
  sarvam: { text: "byModel", className: "bg-[#ffe4cc] text-[#8a3a00]" },
  code: { text: "byCode", className: "bg-[#d9f2e4] text-[#0c5a36]" },
}

const STEP_MS = 3600
const BEFORE = 20_000
const AFTER = 26_000

/** One sentence travelling through the app, from the microphone back to the speaker. */
export function TurnFlow() {
  const { t } = useLanguage()
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(
    () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
  const [inView, setInView] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const running = playing && inView

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.2,
    })
    if (box.current) observer.observe(box.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!running) return
    const timer = setTimeout(() => setStep((step + 1) % steps.length), STEP_MS)
    return () => clearTimeout(timer)
  }, [running, step])

  const said = t("demoLandlordYou")
  const reply = t("demoLandlordReply", { amount: formatRupees(AFTER) })
  const chip = "rounded-sm px-3 py-1.5 font-mono text-base"
  const scenes: ReactNode[] = [
    <SoundWave key="mic" active={running} className="h-14 scale-150 text-saffron" />,
    <p key="text" className="text-xl leading-snug">
      “{said}”
    </p>,
    <span key="label" className={cn(chip, "bg-[#ffe4cc] text-lg font-semibold text-[#8a3a00]")}>
      ask_proof
    </span>,
    <div key="offer" className="text-center text-gain">
      <RollingOffer from={BEFORE} to={AFTER} />
    </div>,
    <p key="draft" className="text-xl leading-snug">
      “{t("demoLandlordReply", { amount: "{OFFER}" })}”
    </p>,
    <span key="check" className={cn(chip, "flex items-center gap-2 bg-[#d9f2e4] text-gain")}>
      {"{OFFER}"} = {formatRupees(AFTER)} <RiCheckDoubleLine className="size-6" />
    </span>,
    <p key="voice" className="text-xl leading-snug">
      “{reply}”
    </p>,
  ]
  const current = steps[step]

  return (
    <div ref={box} className="grid gap-6 lg:grid-cols-[1fr_1.1fr] lg:gap-10">
      <ol className="flex min-w-0 flex-col">
        {steps.map(({ icon: Icon, by, tool, title }, index) => (
          <li key={title} className="relative">
            {index < steps.length - 1 && (
              <span
                className="absolute start-[1.45rem] top-12 h-[calc(100%-2.75rem)] w-0.5 overflow-hidden rounded-full bg-border"
                aria-hidden="true"
              >
                <span
                  className={cn(
                    "block size-full origin-top bg-saffron transition-transform duration-500",
                    index >= step && "scale-y-0"
                  )}
                />
              </span>
            )}
            <button
              type="button"
              aria-current={index === step ? "step" : undefined}
              onClick={() => {
                setStep(index)
                setPlaying(false)
              }}
              className={cn(
                "flex w-full items-center gap-4 rounded-xl p-2 text-start transition-colors outline-none hover:bg-secondary/70 focus-visible:ring-3 focus-visible:ring-ring/50",
                index === step && "bg-secondary"
              )}
            >
              <span
                className={cn(
                  "relative grid size-8 shrink-0 place-items-center rounded-full border-2 bg-card transition-all duration-300",
                  index === step
                    ? "scale-125 border-saffron bg-saffron text-white"
                    : index < step
                      ? "border-saffron text-saffron"
                      : "text-muted-foreground"
                )}
              >
                <Icon className="size-4" />
              </span>
              <span className="min-w-0 flex-1 leading-snug font-medium">
                {index + 1}. {t(title)}
              </span>
              <span
                className={cn(
                  "shrink-0 rounded-sm px-2 py-0.5 text-xs font-semibold",
                  badge[by].className
                )}
              >
                {tool || t(badge[by].text)}
              </span>
            </button>
          </li>
        ))}
      </ol>

      <div className="order-first flex min-h-96 min-w-0 flex-col overflow-hidden rounded-xl border bg-card lg:sticky lg:top-24 lg:order-none lg:self-start">
        <div className="h-1 bg-secondary">
          <span
            key={`${step}-${running}`}
            className={cn("block h-full origin-left bg-saffron", running && "animate-fill")}
            style={{ "--duration": `${STEP_MS}ms` } as CSSProperties}
          />
        </div>
        <div
          className="relative flex min-h-52 flex-1 items-center justify-center gap-4 overflow-hidden px-6 py-8"
          style={{ background: backgrounds.landlord }}
        >
          <div key={step} className="z-10 min-w-0 animate-rise-in text-primary">
            {scenes[step]}
          </div>
          {step === steps.length - 1 && (
            <CharacterAvatar
              character="landlord"
              mood="hurt"
              bare
              alive
              className={cn("-me-4 -mb-8 size-40 self-end sm:size-48", running && "animate-talk")}
            />
          )}
        </div>
        <div className="flex items-start gap-4 p-5" aria-live={playing ? "off" : "polite"}>
          <div className="min-w-0 flex-1">
            <h3 className="heading text-2xl">{t(current.title)}</h3>
            <p className="mt-1.5 leading-relaxed text-muted-foreground">{t(current.text)}</p>
          </div>
          <button
            type="button"
            aria-label={t(playing ? "pause" : "play")}
            onClick={() => setPlaying(!playing)}
            className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground transition outline-none hover:brightness-125 focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-90"
          >
            {playing ? <RiPauseFill className="size-5" /> : <RiPlayFill className="size-5" />}
          </button>
        </div>
      </div>
    </div>
  )
}
