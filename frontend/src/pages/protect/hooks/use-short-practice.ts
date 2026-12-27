import { useEffect, useState } from "react"
import { toast } from "sonner"

import { useContent } from "@/hooks/use-content"
import { useLanguage } from "@/hooks/use-language"
import { ApiError } from "@/lib/api/api-error"
import { toolErrorKey } from "@/lib/tool-error"
import { usePreparedVoice } from "@/pages/protect/hooks/use-prepared-voice"
import type { WorkStep } from "@/types/steps"

const PATIENCE_MS = 12_000
const RULES: WorkStep = { service: "rules", ms: null, ok: true }
const SCRIPTED: WorkStep = { service: "scripted", ms: null, ok: true }

export interface LostAnswer {
  words: string | Blob
  why: string
}

interface ShortPracticeOptions<Line extends string, Move extends string> {
  /** The folder with the character's lines */
  topic: string
  opening: Line
  /** The second line, loaded early so it is ready to play */
  next: Line
  understand: (
    words: string | Blob,
    signal: AbortSignal
  ) => Promise<{ said: string; moves: Move[]; steps: WorkStep[] }>
  /** Applies the rules and returns what the character says */
  onMoves: (moves: Move[]) => Line
}

/** A practice with written lines. Models only name what was said, and buttons work without them. */
export function useShortPractice<Line extends string, Move extends string>({
  topic,
  opening,
  next,
  understand,
  onMoves,
}: ShortPracticeOptions<Line, Move>) {
  const { t } = useLanguage()
  const lines = useContent<Record<Line, { text: string; audio_url: string }>>(topic)
  const { say, hush, heard } = usePreparedVoice()
  const [line, setLine] = useState(opening)
  const [said, setSaid] = useState("")
  const [turn, setTurn] = useState(0)
  const [busy, setBusy] = useState(false)
  const [steps, setSteps] = useState<WorkStep[]>([])
  const [lost, setLost] = useState<LostAnswer | null>(null)

  // Wakes the server while the player reads
  const nextUrl = lines?.[next].audio_url
  useEffect(() => {
    if (nextUrl) void fetch(nextUrl).catch(() => {})
  }, [nextUrl])

  function speak(name: Line) {
    setLine(name)
    if (lines) void say(lines[name].audio_url)
  }

  function answer(moves: Move[], words: string, work: WorkStep[]) {
    setLost(null)
    setSaid(words)
    setTurn((count) => count + 1)
    setSteps([...work, RULES])
    speak(onMoves(moves))
  }

  async function send(words: string | Blob) {
    if (busy || !words) return
    hush()
    setBusy(true)
    setLost(null)
    try {
      const result = await understand(words, AbortSignal.timeout(PATIENCE_MS))
      answer(result.moves, result.said, result.steps)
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

  return {
    ready: lines !== null,
    text: lines?.[line].text ?? "",
    said,
    turn,
    busy,
    lost,
    steps:
      lines && heard === lines[line].audio_url
        ? [...steps, { service: "prepared", ms: null, ok: true } as WorkStep]
        : steps,
    send: (words: string | Blob) => void send(words),
    /** An answer chosen with a button. No model is needed for it. */
    choose: (move: Move, words: string) => answer([move], words, [SCRIPTED]),
    begin: (name: Line) => {
      setSaid("")
      setSteps([])
      setLost(null)
      speak(name)
    },
  }
}
