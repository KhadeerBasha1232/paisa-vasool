import { useEffect, useRef, useState } from "react"
import { RiHistoryLine } from "@remixicon/react"
import { toast } from "sonner"

import { CharacterAvatar } from "@/components/characters/character-avatar"
import { SpeakOrType } from "@/components/speak-or-type"
import { UnderTheHood } from "@/components/under-the-hood"
import { useLanguage } from "@/hooks/use-language"
import { ApiError } from "@/lib/api/api-error"
import { gameApi } from "@/lib/api/game-api"
import { audioPlayer } from "@/lib/audio-player"
import { formatRupees } from "@/lib/format-rupees"
import { newId } from "@/lib/new-id"
import { toolErrorKey } from "@/lib/tool-error"
import { cn } from "@/lib/utils"
import type { PlayedTurn } from "@/pages/play/hooks/use-game"
import type { Replay, ReplayOutcome } from "@/types/game"

const MAX_WORDS = 60

function Outcome({ title, before, outcome }: { title: string; before: number; outcome: ReplayOutcome }) {
  const { t } = useLanguage()
  const change = Math.abs(outcome.offer - before)
  return (
    <div className="min-w-0 rounded-xl border bg-card p-4">
      <h4 className="text-sm text-muted-foreground">{title}</h4>
      <p className="mt-1 heading text-2xl tabular-nums sm:text-3xl">
        {formatRupees(outcome.offer)}
      </p>
      <p className={cn("mt-1 text-sm", change > 0 && "font-semibold text-gain")}>
        {outcome.moves.length ? outcome.moves.map(({ label }) => label).join(" · ") : t("timeNone")}
        {change > 0 && ` · +${formatRupees(change)}`}
      </p>
    </div>
  )
}

/** One moment of the call, played again with another sentence. The score is already final. */
export function TimeMachine({ level, turns }: { level: string; turns: PlayedTurn[] }) {
  const { t } = useLanguage()
  // The server keeps the last three moments
  const moments = turns.filter(({ checkpoint }) => checkpoint).slice(-3)
  const [chosen, setChosen] = useState(moments.at(-1)?.checkpoint ?? "")
  const [busy, setBusy] = useState(false)
  const [replay, setReplay] = useState<Replay | null>(null)
  /** Sending the same words again after a lost answer must not count as another try */
  const lost = useRef<{ words: string | Blob; branch: string } | null>(null)
  useEffect(() => () => audioPlayer.stop(), [])
  if (!moments.length) return null

  async function send(words: string | Blob) {
    if (!words || busy) return
    audioPlayer.unlock()
    const branch = lost.current?.words === words ? lost.current.branch : newId()
    lost.current = { words, branch }
    setBusy(true)
    setReplay(null)
    try {
      const answer = await gameApi.replay(chosen, branch, words)
      lost.current = null
      setReplay(answer)
      if (answer.alternate.moves.length) audioPlayer.chime()
      if (answer.audio) void audioPlayer.playBase64(answer.audio).catch(() => {})
    } catch (error) {
      const isGone = error instanceof ApiError && error.status === 410
      toast.error(t(isGone ? "timeExpired" : toolErrorKey(error, "notHeard")))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="flex flex-col gap-4 rounded-xl border border-saffron/30 bg-[#fff8f0] p-5">
      <header>
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <RiHistoryLine className="size-5 text-saffron" /> {t("timeTitle")}
        </h2>
        <p className="mt-1 leading-relaxed">{t("timeText")}</p>
      </header>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 font-medium">{t("timePick")}</legend>
        {moments.map(({ said, checkpoint }) => (
          <button
            key={checkpoint}
            type="button"
            aria-pressed={checkpoint === chosen}
            onClick={() => {
              setChosen(checkpoint!)
              setReplay(null)
            }}
            className={cn(
              "rounded-lg border bg-card px-4 py-2.5 text-start leading-snug wrap-anywhere outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              checkpoint === chosen && "border-saffron ring-1 ring-saffron"
            )}
          >
            “{said.length > MAX_WORDS ? `${said.slice(0, MAX_WORDS)}…` : said}”
          </button>
        ))}
      </fieldset>
      <SpeakOrType
        label={t("timeSay")}
        placeholder={t("typeHere")}
        submitText={t("passTry")}
        busyText={busy ? t("thinking") : null}
        maxLength={500}
        onSend={(words) => void send(words)}
      />
      {replay && (
        <div role="status" className="flex animate-rise-in flex-col gap-3">
          <p className="text-sm wrap-anywhere text-muted-foreground">
            {t("you")}: “{replay.said}”
          </p>
          <div className="flex items-end gap-3">
            <CharacterAvatar
              character={level}
              mood={replay.alternate.moves.length ? "hurt" : "annoyed"}
              alive
              className="size-16 shrink-0"
            />
            <p className="min-w-0 rounded-xl border bg-card p-3 leading-relaxed">
              {replay.reaction}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Outcome title={t("timeWas")} before={replay.before} outcome={replay.original} />
            <Outcome title={t("timeNow")} before={replay.before} outcome={replay.alternate} />
          </div>
          <UnderTheHood steps={replay.steps} />
        </div>
      )}
    </section>
  )
}
