import { useCallback, useEffect, useRef, useState } from "react"

import type { TextKey } from "@/hooks/use-language"
import { liveCallApi } from "@/lib/api/live-call-api"
import { API_BASE_URL } from "@/lib/config"
import { hideLongNumbers } from "@/lib/hide-long-numbers"
import { toolErrorKey } from "@/lib/tool-error"
import type { LiveCallResult, LiveEnding, LiveLine } from "@/types/live-call"

export type LiveStage = "ready" | "calling" | "talking" | "judging" | "done"

const CONNECT_MS = 15_000
// The server accepts no more than this
const MAX_LINES = 80
const MAX_LINE = 1000

/** Sarvam's kit needs these, but our server fills in the real ones and keeps them to itself. */
const HIDDEN = "server"

interface Call {
  id: string
  stop: () => Promise<void>
  ended: boolean
}

/** One call with the voice agent, from the first ring to the result. */
export function useLiveCall(maxSeconds: number) {
  const [stage, setStage] = useState<LiveStage>("ready")
  const [lines, setLines] = useState<LiveLine[]>([])
  const [speaking, setSpeaking] = useState(false)
  const [result, setResult] = useState<LiveCallResult | null>(null)
  const [error, setError] = useState<TextKey | null>(null)
  const call = useRef<Call | null>(null)
  const said = useRef<LiveLine[]>([])

  const end = useCallback(async (endedBy: LiveEnding) => {
    const current = call.current
    if (!current || current.ended) return
    current.ended = true
    setStage("judging")
    await current.stop().catch(() => {})
    try {
      const answer = await liveCallApi.finish(current.id, endedBy, said.current.slice(-MAX_LINES))
      if (call.current !== current) return
      setResult(answer)
      setStage("done")
    } catch (failure) {
      if (call.current !== current) return
      setError(toolErrorKey(failure, "liveEmpty"))
      setStage("ready")
    }
  }, [])

  /** Call this from a tap, or the browser won't open the microphone. */
  const start = useCallback(async () => {
    setError(null)
    setResult(null)
    setLines([])
    said.current = []
    setStage("calling")
    const current: Call = { id: "", stop: async () => {}, ended: false }
    call.current = current
    const stopped = () => call.current !== current || current.ended
    try {
      // Asked first, so a blocked microphone never costs a call
      const microphone = await navigator.mediaDevices.getUserMedia({ audio: true })
      microphone.getTracks().forEach((track) => track.stop())
    } catch {
      if (stopped()) return
      setError("micNeeded")
      setStage("ready")
      return
    }
    try {
      const { BrowserAudioInterface, ConversationAgent, InteractionType } =
        await import("@sarvam/voice-agents-sdk/browser")
      if (stopped()) return
      const { id } = await liveCallApi.start()
      if (stopped()) return
      current.id = id
      const agent = new ConversationAgent({
        apiKey: HIDDEN,
        baseUrl: `${API_BASE_URL}/live-calls/${id}/`,
        config: {
          org_id: HIDDEN,
          workspace_id: HIDDEN,
          app_id: HIDDEN,
          user_identifier: id,
          user_identifier_type: "custom",
          interaction_type: InteractionType.CALL,
          input_sample_rate: 16000,
          output_sample_rate: 16000,
        },
        audioInterface: new BrowserAudioInterface(),
        transcriptCallback: async ({ role, content }) => {
          const text = hideLongNumbers(content.trim()).slice(0, MAX_LINE)
          if (!text || stopped()) return
          const who = String(role) === "user" ? "player" : "caller"
          said.current = [...said.current, { who, text }]
          setLines(said.current)
        },
        stateCallback: (state) => setSpeaking(String(state) === "speaking"),
        // Also runs after our own stop, where `end` has nothing left to do
        endCallback: () => end("caller"),
      })
      current.stop = () => agent.stop()
      await agent.start()
      if (!(await agent.waitForConnect(CONNECT_MS / 1000))) throw new Error("No answer")
      if (stopped()) return void agent.stop().catch(() => {})
      setStage("talking")
    } catch (failure) {
      if (stopped()) return
      current.ended = true
      void current.stop().catch(() => {})
      setError(toolErrorKey(failure))
      setStage("ready")
    }
  }, [end])

  useEffect(() => {
    if (stage !== "talking") return
    const timer = setTimeout(() => void end("time"), maxSeconds * 1000)
    return () => clearTimeout(timer)
  }, [end, maxSeconds, stage])

  // Leaving the page hangs up, because every minute is paid for
  useEffect(
    () => () => {
      const current = call.current
      call.current = null
      if (current && !current.ended) {
        current.ended = true
        void current.stop().catch(() => {})
      }
    },
    []
  )

  const cancel = useCallback(() => {
    const current = call.current
    call.current = null
    if (current) {
      current.ended = true
      void current.stop().catch(() => {})
    }
    setStage("ready")
  }, [])

  return { stage, lines, speaking, result, error, start, cancel, hangUp: () => void end("player") }
}
