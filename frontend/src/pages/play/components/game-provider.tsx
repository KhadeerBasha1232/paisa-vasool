import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import type { ReactNode } from "react"
import { useNavigate } from "react-router"
import { toast } from "sonner"

import { useAuth } from "@/hooks/use-auth"
import { useLanguage } from "@/hooks/use-language"
import { ApiError, getErrorMessage } from "@/lib/api/api-error"
import { gameApi, type PlayerTurn } from "@/lib/api/game-api"
import { audioPlayer } from "@/lib/audio-player"
import { pendingScore } from "@/lib/pending-score"
import { voiceRecorder } from "@/lib/voice-recorder"
import { useBriefing } from "@/pages/play/hooks/use-briefing"
import {
  GameContext,
  type GameContextValue,
  type Message,
  type Phase,
} from "@/pages/play/hooks/use-game"
import { paths } from "@/routes/paths"
import type { GameResult, GameState, GoodMove } from "@/types/game"

export interface GameProviderProps {
  level: string
  children: ReactNode
}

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
  const [result, setResult] = useState<GameResult | null>(null)
  const [failedTurn, setFailedTurn] = useState<PlayerTurn | null>(null)
  const [micReady, setMicReady] = useState(false)

  const gameId = useRef("")
  const fillers = useRef<string[]>([])
  const turnCount = useRef(0)
  const patience = useRef(0)
  // Goes up when a call starts or ends, so late answers from an old call are ignored
  const callNumber = useRef(0)

  const leaveCall = useCallback(() => {
    callNumber.current += 1
    audioPlayer.stop()
    voiceRecorder.close()
  }, [])

  useEffect(() => leaveCall, [leaveCall])

  /** Shows and speaks one line. Without sound, the caption stays up long enough to read. */
  const say = useCallback(async (text: string, play: (() => Promise<void>) | null) => {
    setMessages((current) => [...current, { from: "character", text }])
    setPhase("speaking")
    try {
      if (!play) throw new Error("No sound")
      await play()
    } catch {
      await readingTime(text)
    }
  }, [])

  const giveTurn = useCallback(() => {
    // The player may already have started talking over the character
    setPhase((current) => (current === "speaking" ? "your_turn" : current))
  }, [])

  const startCall = useCallback(async () => {
    audioPlayer.unlock()
    const call = ++callNumber.current
    setPhase("connecting")
    setResult(null)
    setFailedTurn(null)
    setMessages([])
    setGoodMoves([])
    turnCount.current = 0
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
      const game = await gameApi.start(level, language)
      if (call !== callNumber.current) return false
      gameId.current = game.id
      fillers.current = game.fillers
      game.fillers.forEach((url) => audioPlayer.preload(url))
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
        toast.error(getErrorMessage(error))
      }
      voiceRecorder.close()
      setPhase("idle")
      return false
    }
  }, [giveTurn, language, level, navigate, say, t])

  const showResult = useCallback(
    (finished: GameResult) => {
      setResult(finished)
      setPhase("ended")
      voiceRecorder.close()
      if (finished.stars >= 2) audioPlayer.coins()
      if (isGuest) pendingScore.keep(gameId.current)
      else refreshAccount()
    },
    [isGuest, refreshAccount]
  )

  const sendTurn = useCallback(
    async (turn: PlayerTurn) => {
      const call = callNumber.current
      const isCurrent = () => call === callNumber.current
      setPhase("thinking")
      setFailedTurn(null)
      setGoodMoves([])

      // "Hmm..." on every other turn covers the wait without becoming a habit
      const count = turnCount.current++
      const filler = count % 2 === 0 ? fillers.current[(count / 2) % fillers.current.length] : null
      const fillerDone = filler ? audioPlayer.playUrl(filler).catch(() => {}) : Promise.resolve()

      try {
        const response = await gameApi.playTurn(gameId.current, turn)
        if (!isCurrent()) return
        const heard = response.transcript
        if (heard) setMessages((current) => [...current, { from: "player", text: heard }])
        setState(response.state)
        setGoodMoves(response.good_moves)
        if (response.good_moves.length) {
          audioPlayer.chime()
          navigator.vibrate?.([40, 40, 80])
        } else if (response.state.patience < patience.current) {
          audioPlayer.thud()
          navigator.vibrate?.(120)
        }
        patience.current = response.state.patience

        if (response.reply) {
          const { text, audio_url: url } = response.reply
          await fillerDone
          if (!isCurrent()) return
          await say(text, url ? () => audioPlayer.playUrl(url) : null)
        } else {
          const reply = await gameApi.reply(gameId.current).catch(() =>
            // The turn has already counted, so only the reply is asked for again
            gameApi.reply(gameId.current)
          )
          await fillerDone
          if (!isCurrent()) return
          const audio = reply.audio
          await say(reply.text, audio ? () => audioPlayer.playBase64(audio) : null)
        }
        if (!isCurrent()) return

        if (response.result) {
          showResult(response.result)
        } else {
          giveTurn()
        }
      } catch (error) {
        if (!isCurrent()) return
        toast.error(getErrorMessage(error))
        setFailedTurn(turn)
        setPhase("your_turn")
      }
    },
    [giveTurn, say, showResult]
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

  const startTalking = useCallback(() => {
    if (!voiceRecorder.ready || state?.status !== "active") return
    if (phase !== "your_turn" && phase !== "speaking") return
    audioPlayer.stop()
    voiceRecorder.start(() => void stopTalking())
    setPhase("recording")
  }, [phase, state, stopTalking])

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
        toast.error(getErrorMessage(error))
        setPhase("your_turn")
      }
    },
    [say, showResult]
  )

  const value = useMemo<GameContextValue>(
    () => ({
      level,
      briefing,
      phase,
      state,
      messages,
      goodMoves,
      result,
      canRetry: failedTurn !== null,
      micReady,
      startCall,
      startTalking,
      stopTalking: () => void stopTalking(),
      sendText: (text) => void sendTurn({ id: newTurnId(), text }),
      retry: () => {
        if (failedTurn) void sendTurn(failedTurn)
      },
      finish: (action) => void finish(action),
    }),
    [
      level,
      briefing,
      phase,
      state,
      messages,
      goodMoves,
      result,
      failedTurn,
      micReady,
      startCall,
      startTalking,
      stopTalking,
      sendTurn,
      finish,
    ]
  )

  return <GameContext value={value}>{children}</GameContext>
}
