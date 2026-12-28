import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import type { ReactNode } from "react"
import { useNavigate, useSearchParams } from "react-router"
import { toast } from "sonner"

import { useAuth } from "@/hooks/use-auth"
import { useLanguage } from "@/hooks/use-language"
import { ApiError } from "@/lib/api/api-error"
import { gameApi, type PlayerTurn } from "@/lib/api/game-api"
import { audioPlayer } from "@/lib/audio-player"
import { passport } from "@/lib/passport"
import { readChallenge } from "@/lib/beat-link"
import { callHistory } from "@/lib/call-history"
import { cases, isReady, useCases } from "@/lib/cases"
import { deviceProgress } from "@/lib/device-progress"
import { drill } from "@/lib/drill"
import { errorKey } from "@/lib/error-key"
import { fetchReply } from "@/lib/live-reply"
import { madeChallenge } from "@/lib/made-challenge"
import { pendingScore } from "@/lib/pending-score"
import { roomSeat } from "@/lib/room-seat"
import { story } from "@/lib/story"
import { voiceRecorder } from "@/lib/voice-recorder"
import { useBriefing } from "@/hooks/use-briefing"
import {
  GameContext,
  type CallOptions,
  type Duel,
  type GameContextValue,
  type Message,
  type Phase,
  type PlayedTurn,
} from "@/pages/play/hooks/use-game"
import { paths } from "@/routes/paths"
import type { GameResult, GameState, GoodMove, Hint, Skill, Speaker } from "@/types/game"
import type { WorkStep } from "@/types/steps"

export interface GameProviderProps {
  level: string
  children: ReactNode
}

/** A quick reply doesn't need a "Hmm..." in front of it */
const FILLER_AFTER_MS = 450

function newTurnId() {
  const bytes = crypto.getRandomValues(new Uint8Array(12))
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("")
}

/** Keeps a caption up for about as long as it takes to read. */
function readingTime(text: string) {
  return new Promise((resolve) => setTimeout(resolve, 1200 + text.length * 45))
}

export function GameProvider({ level, children }: GameProviderProps) {
  const { language, t } = useLanguage()
  const { account, refresh: refreshAccount } = useAuth()
  const isGuest = account === null
  const briefing = useBriefing(level)
  const navigate = useNavigate()
  const [phase, setPhase] = useState<Phase>("idle")
  const [state, setState] = useState<GameState | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [goodMoves, setGoodMoves] = useState<GoodMove[]>([])
  const [turns, setTurns] = useState<PlayedTurn[]>([])
  const [result, setResult] = useState<GameResult | null>(null)
  const [failedTurn, setFailedTurn] = useState<PlayerTurn | null>(null)
  const [micReady, setMicReady] = useState(false)
  const [hint, setHint] = useState<Hint | null>(null)
  const [asking, setAsking] = useState(false)
  const [steps, setSteps] = useState<WorkStep[]>([])
  const [duel, setDuel] = useState<Duel | null>(null)
  // Read once, because the address changes when the call starts
  const [search] = useSearchParams()
  const [challenger] = useState(() => readChallenge(search))
  const [caseId] = useState(() => (level === "own" ? search.get("case") : null))
  const [made] = useState(() => (search.has("made") ? madeChallenge.get() : null))
  const [room] = useState(() => (search.has("room") ? roomSeat.get() : null))
  const [inStory] = useState(() => search.has("story"))
  const [inDrill] = useState(() => search.has("drill"))
  const savedCase = useCases().find((item) => item.id === caseId)
  const moneyCase = savedCase && isReady(savedCase) ? savedCase : null

  const gameId = useRef("")
  /** Kept when an answer is lost, so asking again can't cost a second hint */
  const hintId = useRef("")
  const hintSkill = useRef<Skill | null>(null)
  const fillers = useRef<string[]>([])
  const streams = useRef(false)
  const turnCount = useRef(0)
  const patience = useRef(0)
  const knownTwist = useRef(false)
  const startedAt = useRef(0)
  // Goes up when a call starts or ends, so late answers from an old call are ignored
  const callNumber = useRef(0)

  const leaveCall = useCallback(() => {
    callNumber.current += 1
    audioPlayer.stop()
    voiceRecorder.close()
  }, [])

  useEffect(() => leaveCall, [leaveCall])

  /** Shows and speaks one line. Without sound, the caption stays up long enough to read. */
  const say = useCallback(
    async (text: string, play: (() => Promise<void>) | null, speaker: Speaker = "main") => {
      setMessages((current) => [...current, { from: speaker, text }])
      setPhase("speaking")
      try {
        if (!play) throw new Error("No sound")
        await play()
      } catch {
        await readingTime(text)
      }
    },
    []
  )

  const giveTurn = useCallback(() => {
    // The player may already have started talking over the character
    setPhase((current) => (current === "speaking" ? "your_turn" : current))
  }, [])

  const startCall = useCallback(
    async ({ hard, own, theirs }: CallOptions = {}) => {
      audioPlayer.unlock()
      const call = ++callNumber.current
      setPhase("connecting")
      setResult(null)
      setFailedTurn(null)
      setMessages([])
      setGoodMoves([])
      setTurns([])
      setSteps([])
      setHint(null)
      hintId.current = ""
      turnCount.current = 0
      knownTwist.current = false
      try {
        await voiceRecorder.open()
        setMicReady(true)
      } catch {
        if (call !== callNumber.current) return false
        setMicReady(false)
        toast.info(t("micBlocked"))
      }
      // The player left while the browser was asking for the microphone
      if (call !== callNumber.current) {
        voiceRecorder.close()
        return false
      }
      try {
        const game = await gameApi.start({
          level,
          // Everyone in a room plays in the same language
          language: room?.language ?? theirs ?? language,
          player_language: theirs && !room ? language : undefined,
          hard,
          own,
          met: callHistory.lastMeeting(level),
          room: room?.code,
          room_player: room?.player,
        })
        if (call !== callNumber.current) return false
        gameId.current = game.id
        fillers.current = game.fillers
        streams.current = game.streams
        game.fillers.forEach((url) => audioPlayer.preload(url))
        startedAt.current = Date.now()
        setState(game.state)
        patience.current = game.state.patience
        const url = game.reply.audio_url
        void say(game.reply.text, url ? () => audioPlayer.playUrl(url) : null).then(() => {
          if (call === callNumber.current) giveTurn()
        })
        return true
      } catch (error) {
        if (call !== callNumber.current) return false
        const outOfGuestCalls = error instanceof ApiError && error.status === 403
        if (outOfGuestCalls) {
          toast.info(t("guestLimit"), {
            action: { label: t("signup"), onClick: () => void navigate(paths.signup) },
          })
        } else {
          const refused = made && error instanceof ApiError && error.status === 422
          toast.error(t(refused ? "makeNotAllowed" : errorKey(error)))
        }
        voiceRecorder.close()
        setPhase("idle")
        return false
      }
    },
    [giveTurn, language, level, made, navigate, room, say, t]
  )

  const showResult = useCallback(
    (finished: GameResult) => {
      setResult(finished)
      setPhase("ended")
      voiceRecorder.close()
      if (finished.stars >= 2) audioPlayer.coins()
      setDuel((current) =>
        current && current.results.length < 2
          ? { ...current, results: [...current.results, finished] }
          : current
      )
      // Rehearsals use the player's own amounts, so they don't count as savings or scores
      if (briefing?.kind === "own") {
        if (caseId) cases.update(caseId, { rehearsed: finished.percent })
        return
      }
      deviceProgress.addGame(level, finished)
      callHistory.add(level, finished)
      if (inStory) story.finishCall(level, finished)
      if (inDrill) drill.finish(finished, (Date.now() - startedAt.current) / 1000)
      if (isGuest) pendingScore.keep(gameId.current)
      else refreshAccount()
    },
    [briefing, caseId, inDrill, inStory, isGuest, level, refreshAccount]
  )

  const sendTurn = useCallback(
    async (turn: PlayerTurn) => {
      const call = callNumber.current
      const isCurrent = () => call === callNumber.current
      setPhase("thinking")
      setFailedTurn(null)
      setGoodMoves([])

      // "Hmm..." on every other turn covers a slow reply without becoming a habit
      const count = turnCount.current++
      const filler = count % 2 === 0 ? fillers.current[(count / 2) % fillers.current.length] : null
      let fillerDone: Promise<void> = Promise.resolve()
      const fillerTimer = setTimeout(() => {
        if (filler && isCurrent()) fillerDone = audioPlayer.playUrl(filler).catch(() => {})
      }, FILLER_AFTER_MS)

      // Asked for together with the turn, so the answer comes back without a second round trip
      const waiting = new AbortController()
      const askForReply = () => fetchReply(gameId.current, turn.id, streams.current, waiting.signal)
      const early = askForReply().catch(() => null)

      try {
        const response = await gameApi.playTurn(gameId.current, turn)
        if (!isCurrent()) return
        const heard = response.transcript
        if (heard) setMessages((current) => [...current, { from: "player", text: heard }])
        const { event, twist } = response.state
        // The hint's own skill, right after the hint, was done with help
        const helped = hintSkill.current
        hintSkill.current = null
        if (helped && response.good_moves.some(({ skill }) => skill === helped)) {
          passport.add({ skill: helped, scenario: level, passed: true, assisted: true })
        }
        if (event !== "repeat_please") {
          const skill = response.good_moves[0]?.skill ?? null
          setTurns((current) => [
            ...current,
            { said: heard, event, skill, checkpoint: response.checkpoint },
          ])
        }
        if (twist && !knownTwist.current) {
          knownTwist.current = true
          setMessages((current) => [...current, { from: "twist", twist }])
        }
        setState(response.state)
        setSteps(response.steps ?? [])
        setGoodMoves(response.good_moves)
        setHint(null)
        hintId.current = ""
        if (response.good_moves.length) {
          audioPlayer.chime()
          navigator.vibrate?.([40, 40, 80])
        } else if (response.state.patience < patience.current) {
          audioPlayer.thud()
          navigator.vibrate?.(120)
        }
        patience.current = response.state.patience

        if (response.reply) {
          waiting.abort()
          clearTimeout(fillerTimer)
          const { text, audio_url: url } = response.reply
          await fillerDone
          if (!isCurrent()) return
          await say(text, url ? () => audioPlayer.playUrl(url) : null)
        } else {
          // The turn has already counted, so after a dropped connection only the reply is asked for
          const reply = (await early) ?? (await askForReply())
          clearTimeout(fillerTimer)
          await fillerDone
          if (!isCurrent()) return
          void reply.steps.then((made) => {
            if (isCurrent()) setSteps((current) => [...current, ...made])
          })
          await say(reply.text, reply.play, reply.speaker)
        }
        if (!isCurrent()) return

        if (response.result) {
          showResult(response.result)
        } else {
          giveTurn()
        }
      } catch (error) {
        if (!isCurrent()) return
        toast.error(t(errorKey(error)))
        setFailedTurn(turn)
        setPhase("your_turn")
      } finally {
        clearTimeout(fillerTimer)
        waiting.abort()
      }
    },
    [giveTurn, level, say, showResult, t]
  )

  const stopTalking = useCallback(async () => {
    const audio = await voiceRecorder.stop()
    if (audio) {
      void sendTurn({ id: newTurnId(), audio })
      return
    }
    setPhase((current) => {
      if (current !== "recording") return current
      return "your_turn"
    })
  }, [sendTurn])

  const cancelTalking = useCallback(() => {
    voiceRecorder.discard()
    setPhase((current) => (current === "recording" ? "your_turn" : current))
  }, [])

  const startTalking = useCallback((onNobody?: () => void) => {
    if (!voiceRecorder.ready || state?.status !== "active") return
    if (phase !== "your_turn" && phase !== "speaking") return
    audioPlayer.stop()
    voiceRecorder.start(
      () => void stopTalking(),
      onNobody &&
        ((spoke) => {
          if (spoke) return void stopTalking()
          cancelTalking()
          onNobody()
        })
    )
    setPhase("recording")
  }, [cancelTalking, phase, state, stopTalking])

  const finish = useCallback(
    async (action: "accept" | "hang_up") => {
      const call = ++callNumber.current
      audioPlayer.stop()
      setPhase("thinking")
      try {
        const response = await gameApi.finish(gameId.current, action)
        if (call !== callNumber.current) return
        setState(response.state)
        if (response.reply) {
          const { text, audio_url: url } = response.reply
          await say(text, url ? () => audioPlayer.playUrl(url) : null)
          if (call !== callNumber.current) return
        }
        showResult(response.result)
      } catch (error) {
        if (call !== callNumber.current) return
        toast.error(t(errorKey(error)))
        setPhase("your_turn")
      }
    },
    [say, showResult, t]
  )

  const askHint = useCallback(async () => {
    const call = callNumber.current
    // The character stops talking, and the call waits for the player anyway
    audioPlayer.stop()
    hintId.current ||= newTurnId()
    setAsking(true)
    try {
      const answer = await gameApi.hint(gameId.current, { id: hintId.current, coach: language })
      if (call !== callNumber.current) return
      setHint(answer)
      hintSkill.current = answer.skill
      setState((current) => current && { ...current, hints_left: answer.state.hints_left })
    } catch (error) {
      if (call === callNumber.current) toast.error(t(errorKey(error)))
    } finally {
      setAsking(false)
    }
  }, [language, t])

  const hearHint = useCallback(async () => {
    const request = { id: hintId.current, coach: language, spoken: true }
    const answer = await gameApi.hint(gameId.current, request).catch(() => null)
    return answer?.audio ?? null
  }, [language])

  const practise = useCallback(
    async (words: string) => (await gameApi.practise(gameId.current, words)).worked,
    []
  )

  const value = useMemo<GameContextValue>(
    () => ({
      turns,
      level,
      briefing,
      phase,
      state,
      messages,
      goodMoves,
      result,
      canRetry: failedTurn !== null,
      micReady,
      hint,
      askingHint: asking,
      askHint: () => void askHint(),
      hideHint: () => setHint(null),
      hearHint,
      practise,
      steps,
      challenger,
      moneyCase,
      made,
      room,
      inStory,
      inDrill,
      duel,
      setDuel,
      startCall,
      startTalking,
      cancelTalking,
      stopTalking: () => void stopTalking(),
      sendText: (text) => void sendTurn({ id: newTurnId(), text }),
      retry: () => {
        if (failedTurn) void sendTurn(failedTurn)
      },
      finish: (action) => void finish(action),
    }),
    [
      turns,
      level,
      briefing,
      phase,
      state,
      messages,
      goodMoves,
      result,
      failedTurn,
      micReady,
      hint,
      asking,
      askHint,
      hearHint,
      practise,
      steps,
      challenger,
      moneyCase,
      made,
      room,
      inStory,
      inDrill,
      duel,
      startCall,
      startTalking,
      cancelTalking,
      stopTalking,
      sendTurn,
      finish,
    ]
  )

  return <GameContext value={value}>{children}</GameContext>
}
