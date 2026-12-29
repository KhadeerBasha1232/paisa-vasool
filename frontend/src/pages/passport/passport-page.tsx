import { useState } from "react"
import { RiArrowRightLine, RiCheckLine, RiLoader4Line, RiVolumeUpLine } from "@remixicon/react"
import { toast } from "sonner"

import { CharacterAvatar } from "@/components/characters/character-avatar"
import { PassportCard } from "@/components/passport-card"
import { PillButton } from "@/components/pill-button"
import { SpeakOrType } from "@/components/speak-or-type"
import { useLanguage } from "@/hooks/use-language"
import { toolsApi } from "@/lib/api/tools-api"
import { audioPlayer } from "@/lib/audio-player"
import { nextSkill, passport, usePassport } from "@/lib/passport"
import { skills } from "@/lib/skills"
import { toolErrorKey } from "@/lib/tool-error"
import { usePreparedVoice } from "@/pages/protect/hooks/use-prepared-voice"
import type { Skill } from "@/types/game"
import type { Exercise, QuickAnswer } from "@/types/tools"

interface Task {
  id: string
  skill: Skill
  line: Exercise
  /** Answered before, so it can't count as the player's own */
  repeat: boolean
}

/** A new situation for one skill, with no hint and no example until the player has answered. */
export default function PassportPage() {
  const { t, language } = useLanguage()
  const next = nextSkill(usePassport())
  const { say, hush } = usePreparedVoice()
  const [task, setTask] = useState<Task | null>(null)
  const [answer, setAnswer] = useState<QuickAnswer | null>(null)
  const [busy, setBusy] = useState(false)

  async function start() {
    audioPlayer.unlock()
    setBusy(true)
    try {
      const { id, lines } = await toolsApi.startExercise(next, passport.seen(), language)
      setAnswer(null)
      setTask({ id, skill: next, line: lines[0], repeat: passport.hasSeen(lines[0].key) })
      void say(lines[0].audio_url)
    } catch (error) {
      toast.error(t(toolErrorKey(error)))
    } finally {
      setBusy(false)
    }
  }

  async function send(words: string | Blob) {
    if (!task || !words || busy) return
    hush()
    setBusy(true)
    try {
      const result = await toolsApi.answerQuick(task.id, task.line.key, words, language)
      const passed = result.skill === task.skill
      const { skill, line, repeat } = task
      passport.add({ skill, scenario: line.key, passed, assisted: repeat })
      setAnswer(result)
    } catch (error) {
      toast.error(t(toolErrorKey(error, "notHeard")))
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-8 px-5 pt-4 pb-16 lg:pt-10">
      <header className="flex animate-rise-in flex-col items-center gap-3 text-center">
        <h1 className="heading text-4xl sm:text-5xl">{t("passTitle")}</h1>
        <p className="text-lg leading-relaxed text-balance">{t("passText")}</p>
      </header>

      {task && (
        <section className="flex animate-rise-in flex-col gap-4 rounded-xl border bg-card p-5">
          <div>
            <p className="text-sm text-muted-foreground">{t(skills[task.skill].name)}</p>
            <h2 className="mt-1 text-lg leading-snug font-semibold">{task.line.situation}</h2>
            {task.repeat && <p className="mt-2 text-sm">{t("passRepeat")}</p>}
          </div>
          <div className="flex items-end gap-3">
            <CharacterAvatar
              character={task.line.character}
              mood={answer?.skill ? "happy" : "annoyed"}
              alive
              className="size-20 shrink-0"
            />
            <div className="min-w-0 rounded-xl bg-secondary p-3.5 text-lg leading-snug">
              {task.line.text}
              <button
                type="button"
                aria-label={t("coachHear")}
                onClick={() => void say(task.line.audio_url)}
                className="ms-1 inline-grid size-8 place-items-center rounded-full align-middle outline-none hover:bg-card focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <RiVolumeUpLine className="size-5" />
              </button>
            </div>
          </div>
          {answer ? (
            <div role="status" className="flex flex-col gap-3 leading-relaxed">
              <p className="rounded-xl border p-3 wrap-anywhere">“{answer.said}”</p>
              {answer.skill ? (
                <p className="flex gap-2 font-semibold text-gain">
                  <RiCheckLine className="size-5 shrink-0" />
                  {t(task.repeat ? "coachReady" : "passShown")}
                </p>
              ) : (
                <p>
                  {t("passMissed")} <strong className="font-semibold">“{answer.better}”</strong>
                </p>
              )}
            </div>
          ) : (
            <SpeakOrType
              key={task.id}
              label={t("typeHere")}
              placeholder=""
              submitText={t("send")}
              busyText={busy ? t("thinking") : null}
              maxLength={500}
              onSend={(words) => void send(words)}
            />
          )}
        </section>
      )}

      {(!task || answer) && (
        <PillButton
          className="mx-auto min-h-14 px-8 text-lg"
          disabled={busy}
          onClick={() => void start()}
        >
          {busy && <RiLoader4Line className="animate-spin" />}
          {t("passTry")}: {t(skills[next].name)} <RiArrowRightLine />
        </PillButton>
      )}
      <PassportCard link={false} />
      <p className="text-center text-sm text-muted-foreground">{t("privacy")}</p>
    </main>
  )
}
