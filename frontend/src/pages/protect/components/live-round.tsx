import { useEffect, useRef, useState } from "react"
import { RiArrowRightLine, RiLoader4Line, RiPhoneLine } from "@remixicon/react"
import { useNavigate } from "react-router"
import { toast } from "sonner"

import { PillButton } from "@/components/pill-button"
import { PillLink } from "@/components/pill-link"
import { SpeakOrType } from "@/components/speak-or-type"
import { TimeMachine } from "@/components/time-machine"
import { UnderTheHood } from "@/components/under-the-hood"
import { useBriefing } from "@/hooks/use-briefing"
import { useLanguage } from "@/hooks/use-language"
import { ApiError } from "@/lib/api/api-error"
import { gameApi } from "@/lib/api/game-api"
import { fetchReply } from "@/lib/live-reply"
import { audioPlayer } from "@/lib/audio-player"
import { errorKey } from "@/lib/error-key"
import { formatRupees } from "@/lib/format-rupees"
import { newId } from "@/lib/new-id"
import { cn } from "@/lib/utils"
import { paths } from "@/routes/paths"
import type { GameState } from "@/types/game"
import type { WorkStep } from "@/types/steps"

const LEVEL = "repair"
const TURNS = 3

interface Turn {
  said: string
  checkpoint?: string
}

/** A short call with the same mechanic, answered live. The game's own rules move the price. */
export function LiveRound() {
  const { t, language } = useLanguage()
  const navigate = useNavigate()
  const briefing = useBriefing(LEVEL)
  const [state, setState] = useState<GameState | null>(null)
  const [reply, setReply] = useState("")
  const [turns, setTurns] = useState<Turn[]>([])
  const [steps, setSteps] = useState<WorkStep[]>([])
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  /** The call that is still open on the server */
  const open = useRef("")
  /** The same words sent again after a lost answer must not count as another turn */
  const lost = useRef<{ words: string | Blob; id: string } | null>(null)
  const here = useRef(true)
  const streams = useRef(false)

  function hangUp() {
    if (!open.current) return
    // Ending the call also deletes what was said in it
    void gameApi.finish(open.current, "hang_up").catch(() => {})
    open.current = ""
  }

  useEffect(() => {
    here.current = true
    return () => {
      here.current = false
      audioPlayer.stop()
      hangUp()
    }
  }, [])

  async function start() {
    audioPlayer.unlock()
    setBusy(true)
    try {
      const game = await gameApi.start({ level: LEVEL, language })
      open.current = game.id
      streams.current = game.streams
      if (!here.current) return hangUp()
      setState(game.state)
      setReply(game.reply.text)
      if (game.reply.audio_url) void audioPlayer.playUrl(game.reply.audio_url).catch(() => {})
    } catch (error) {
      if (error instanceof ApiError && error.status === 403) {
        toast.info(t("guestLimit"), {
          action: { label: t("signup"), onClick: () => void navigate(paths.signup) },
        })
      } else toast.error(t(errorKey(error)))
    } finally {
      setBusy(false)
    }
  }

  async function send(words: string | Blob) {
    if (!words || busy || !open.current) return
    audioPlayer.stop()
    const id = lost.current?.words === words ? lost.current.id : newId()
    lost.current = { words, id }
    setBusy(true)
    try {
      const game = open.current
      // Asked for together with the turn, so the voice starts sooner
      const waiting = new AbortController()
      const askForReply = () => fetchReply(game, id, streams.current, waiting.signal)
      const early = askForReply().catch(() => null)
      const turn = await gameApi.playTurn(
        game,
        typeof words === "string" ? { id, text: words } : { id, audio: words }
      )
      const answer = turn.reply ? null : ((await early) ?? (await askForReply()))
      if (!answer) waiting.abort()
      if (!here.current) return
      lost.current = null
      setReply(turn.reply?.text ?? answer?.text ?? "")
      setState(turn.state)
      setSteps(turn.steps ?? [])
      void answer?.steps.then((made) => {
        if (here.current) setSteps((current) => [...current, ...made])
      })
      if (turn.good_moves.length) audioPlayer.chime()
      const url = turn.reply?.audio_url
      const playing = answer?.play?.() ?? (url ? audioPlayer.playUrl(url) : Promise.resolve())
      const heard = playing.catch(() => {})
      // Unclear speech costs nothing here either
      if (turn.state.event === "repeat_please") return
      const played = [...turns, { said: turn.transcript, checkpoint: turn.checkpoint }]
      setTurns(played)
      if (turn.result) open.current = ""
      if (turn.result || played.length >= TURNS || turn.state.status !== "active") {
        // Ending the call would cut off a voice that is still arriving
        void heard.then(hangUp)
        setDone(true)
      }
    } catch (error) {
      if (here.current) toast.error(t(errorKey(error)))
    } finally {
      setBusy(false)
    }
  }

  const less = state ? state.opening - state.offer : 0

  return (
    <section className="flex w-full min-w-0 flex-col gap-4 border-t pt-5">
      <header>
        <h2 className="heading text-2xl leading-tight">{t("roundLiveTitle")}</h2>
        <p className="mt-1.5 leading-relaxed">{t("roundLiveText", { count: TURNS })}</p>
      </header>

      {!state && (
        <>
          <PillButton
            className="h-auto min-h-12 self-start py-2"
            disabled={busy}
            onClick={() => void start()}
          >
            {t("roundLiveStart")}
            {busy ? <RiLoader4Line className="animate-spin" /> : <RiArrowRightLine />}
          </PillButton>
          <p className="text-sm text-muted-foreground">{t("liveNote")}</p>
        </>
      )}

      {state && (
        <>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 rounded-xl border border-saffron/40 bg-[#fff6ec] px-4 py-3">
            <p className="heading text-3xl tabular-nums" role="status">
              {less > 0 && (
                <span className="me-2 text-lg text-muted-foreground line-through">
                  {formatRupees(state.opening)}
                </span>
              )}
              <span className={cn(less > 0 && "text-gain")}>{formatRupees(state.offer)}</span>
            </p>
            {!done && (
              <p className="text-sm font-medium">
                {t("liveLeft", { count: TURNS - turns.length })}
              </p>
            )}
          </div>
          {turns.length > 0 && (
            <p className="max-w-full self-end rounded-xl border p-3 wrap-anywhere">
              {turns[turns.length - 1].said}
            </p>
          )}
          <p role="status" className="self-start rounded-xl bg-secondary p-4 text-lg">
            {reply}
          </p>
        </>
      )}

      {state && !done && (
        <>
          {briefing && (
            <div>
              <h3 className="font-semibold">{t("facts")}</h3>
              <ul className="mt-1.5 flex list-disc flex-col gap-1 ps-5 leading-relaxed">
                {briefing.facts.map(({ text }) => (
                  <li key={text}>{text}</li>
                ))}
              </ul>
            </div>
          )}
          <SpeakOrType
 handsFree
            key={turns.length}
            label={t("typeHere")}
            hideLabel
            placeholder={t("typeHere")}
            submitText={t("send")}
            busyText={busy ? t("thinking") : null}
            maxLength={500}
            onSend={(words) => void send(words)}
          />
        </>
      )}

      {steps.length > 0 && <UnderTheHood steps={steps} />}

      {done && (
        <>
          <p className="text-lg font-semibold">
            {less > 0 ? t("liveWon", { amount: formatRupees(less) }) : t("liveSame")}
          </p>
          <TimeMachine level={LEVEL} turns={turns} />
          <aside className="flex flex-col gap-2 rounded-xl border bg-card p-5">
            <p className="text-sm font-medium text-muted-foreground">{t("demoNext")}</p>
            <h3 className="heading text-2xl leading-tight">{t("liveTitle")}</h3>
            <p className="leading-relaxed">{t("liveText")}</p>
            <PillLink to={paths.liveCall} className="mt-1 h-auto min-h-12 self-start py-2">
              <RiPhoneLine /> {t("liveStart")}
            </PillLink>
          </aside>
        </>
      )}
    </section>
  )
}
