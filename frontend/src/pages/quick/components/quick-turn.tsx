import { useEffect, useState } from "react"
import {
  RiArrowRightLine,
  RiKeyboardLine,
  RiLoader4Line,
  RiMicFill,
  RiStopFill,
} from "@remixicon/react"
import { toast } from "sonner"

import { CharacterAvatar } from "@/components/characters/character-avatar"
import { PillButton } from "@/components/pill-button"
import { useLanguage } from "@/hooks/use-language"
import { useVoiceNote } from "@/hooks/use-voice-note"
import { ApiError } from "@/lib/api/api-error"
import { toolsApi } from "@/lib/api/tools-api"
import { audioPlayer } from "@/lib/audio-player"
import { addQuickAnswer, skills } from "@/lib/skills"
import { toolErrorKey } from "@/lib/tool-error"
import { TextTurnForm } from "@/pages/play/components/text-turn-form"
import { TimeRing } from "@/components/time-ring"
import type { Skill } from "@/types/game"
import type { QuickLine } from "@/types/tools"

export interface QuickTurnProps {
  roundId: string
  line: QuickLine
  onDone: (skill: Skill | null) => void
}

const SECONDS = 10
const TICK_MS = 200

type Step = "listening" | "answering" | "checking" | "answered"

/** One line to answer: hear it, answer within ten seconds, see what it showed. */
export function QuickTurn({ roundId, line, onDone }: QuickTurnProps) {
  const { t, language } = useLanguage()
  const [step, setStep] = useState<Step>("listening")
  const [left, setLeft] = useState(SECONDS)
  const [typing, setTyping] = useState(false)
  const [said, setSaid] = useState("")
  const [skill, setSkill] = useState<Skill | null>(null)

  const send = async (answer: string | Blob) => {
    setStep("checking")
    try {
      const result = await toolsApi.answerQuick(roundId, line.key, answer, language)
      setSaid(result.said)
      setSkill(result.skill)
      if (result.skill) {
        addQuickAnswer(result.skill)
        audioPlayer.chime()
      } else audioPlayer.thud()
      setStep("answered")
    } catch (error) {
      const over = error instanceof ApiError && error.status === 409
      toast.error(t(over ? "quickOver" : toolErrorKey(error, "notHeard")))
      // They can try the same line again with fresh time
      setLeft(SECONDS)
      setStep("answering")
    }
  }
  const { recording, toggle } = useVoiceNote((clip) => void send(clip), true)

  useEffect(() => {
    let gone = false
    // Without sound the line is on screen, so the round goes on
    const wait = new Promise((resolve) => setTimeout(resolve, 1500))
    audioPlayer
      .playUrl(line.audio_url)
      .catch(() => wait)
      .then(() => {
        if (!gone) setStep((current) => (current === "listening" ? "answering" : current))
      })
    return () => {
      gone = true
      audioPlayer.stop()
    }
  }, [line])

  // Typing takes longer than talking, so only spoken answers are timed
  const running = step === "answering" && !typing && left > 0
  useEffect(() => {
    if (!running) return
    const timer = setTimeout(() => {
      const next = Math.max(0, left - TICK_MS / 1000)
      setLeft(next)
      if (next > 0) return
      if (recording) toggle()
      else setStep("answered")
    }, TICK_MS)
    return () => clearTimeout(timer)
  }, [left, recording, running, toggle])

  const answered = step === "answered"
  return (
    <section className="flex w-full animate-rise-in flex-col items-center gap-5 text-center">
      <TimeRing left={left / SECONDS} label={t("quickLeft", { count: Math.ceil(left) })}>
        <CharacterAvatar
          character={line.character}
          mood={answered ? (skill ? "hurt" : "happy") : "annoyed"}
          alive
          className="size-full"
        />
      </TimeRing>
      <p className="heading text-2xl leading-snug">“{line.text}”</p>

      {step === "listening" && <p className="text-muted-foreground">{t("quickListen")}</p>}
      {step === "checking" && (
        <p className="flex items-center gap-2 text-muted-foreground" role="status">
          <RiLoader4Line className="size-5 animate-spin" /> {t("checking")}
        </p>
      )}
      {step === "answering" &&
        (typing ? (
          <TextTurnForm
            placeholder={t("typeHere")}
            sendLabel={t("send")}
            disabled={false}
            onSend={(text) => void send(text)}
          />
        ) : (
          <div className="flex flex-col items-center gap-3">
            <PillButton
              tone={recording ? "danger" : "dark"}
              className="min-h-14 px-8 text-lg"
              onClick={toggle}
            >
              {recording ? <RiStopFill /> : <RiMicFill />}
              {t(recording ? "quickSend" : "quickAnswer")}
            </PillButton>
            {!recording && (
              <button
                type="button"
                onClick={() => setTyping(true)}
                className="flex items-center gap-1.5 rounded-sm py-1 text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <RiKeyboardLine className="size-4" /> {t("quickType")}
              </button>
            )}
          </div>
        ))}

      {answered && (
        <div role="status" className="flex w-full animate-rise-in flex-col gap-4">
          {said && <p className="text-sm break-words text-muted-foreground">“{said}”</p>}
          {skill ? (
            <p className="text-xl font-semibold text-gain">
              {t("quickGood", { skill: t(skills[skill].name) })}
            </p>
          ) : (
            <p className="leading-relaxed">{t(said ? "quickNone" : "quickLate")}</p>
          )}
          {!skill && (
            <p className="rounded-xl border border-saffron/30 bg-[#fff8f0] p-4 text-lg leading-relaxed">
              “{line.better}”
            </p>
          )}
          <PillButton className="min-h-13 text-lg" autoFocus onClick={() => onDone(skill)}>
            {t("quickNext")} <RiArrowRightLine />
          </PillButton>
        </div>
      )}
    </section>
  )
}
