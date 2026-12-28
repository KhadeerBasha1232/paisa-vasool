import { useCallback, useEffect, useRef, useState } from "react"

import { useContent } from "@/hooks/use-content"
import { audioPlayer } from "@/lib/audio-player"
import { openMicLevel, type MicLevel } from "@/lib/mic-level"
import type { PreparedLine } from "@/types/tools"

/** What he asks at the start, and after each time the player stays quiet */
export const prices = [2000, 1800, 1650, 1450, 1300]
/** Each silence is a little longer than the last */
const SECONDS = [3, 4, 5, 6]
const LINES = ["open", "drop_1", "drop_2", "drop_3", "drop_4"]

const TICK_MS = 50
/** His own voice can still be in the room for a moment */
const SETTLE_MS = 500
/** A cough or a car horn is shorter than this */
const TALKING_MS = 300
const QUIETEST = 0.06

type Phase = "ready" | "starting" | "his_turn" | "name_price" | "silence" | "won" | "spoke"

const rest = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** He drops his price each time the silence holds. Loudness is measured on the device only. */
export function useSilence() {
  const lines = useContent<Record<string, PreparedLine>>("quiet")
  const [phase, setPhase] = useState<Phase>("ready")
  const [step, setStep] = useState(0)
  const [left, setLeft] = useState(1)
  const [hasMic, setHasMic] = useState(true)
  const mic = useRef<MicLevel | null>(null)
  /** Goes up when a round starts or the page is left, so an old round stops */
  const round = useRef(0)
  const broke = useRef(false)

  const stop = useCallback(() => {
    round.current++
    audioPlayer.stop()
    mic.current?.close()
    mic.current = null
  }, [])
  useEffect(() => stop, [stop])

  const speak = async (index: number) => {
    const line = lines![LINES[index]]
    setStep(index)
    setPhase("his_turn")
    // Without sound there is still time to read the line
    await audioPlayer.playUrl(line.audio_url).catch(() => rest(1200 + line.text.length * 45))
  }

  /** True when nobody spoke until the time was up */
  const holds = async (seconds: number, current: number) => {
    broke.current = false
    setLeft(1)
    setPhase("silence")
    let room = QUIETEST
    let loud = 0
    const started = performance.now()
    for (;;) {
      await rest(TICK_MS)
      if (round.current !== current) return false
      const passed = performance.now() - started
      const level = mic.current?.read() ?? 0
      // The first moment tells how noisy the room is
      if (passed < SETTLE_MS) room = Math.min(0.3, Math.max(room, level * 1.6))
      else loud = level > room ? loud + TICK_MS : Math.max(0, loud - TICK_MS)
      if (broke.current || loud >= TALKING_MS) return false
      setLeft(Math.max(0, 1 - passed / (seconds * 1000)))
      if (passed >= seconds * 1000) return true
    }
  }

  const start = async () => {
    if (!lines) return
    stop()
    const current = round.current
    audioPlayer.unlock()
    setPhase("starting")
    const opened = await openMicLevel().catch(() => null)
    if (round.current !== current) return opened?.close()
    mic.current = opened
    setHasMic(opened !== null)
    await speak(0)
    if (round.current === current) setPhase("name_price")
  }

  /** The player has named a price and now has to keep quiet */
  const goQuiet = async () => {
    const current = round.current
    for (const [index, seconds] of SECONDS.entries()) {
      const quiet = await holds(seconds, current)
      if (round.current !== current) return
      if (!quiet) {
        audioPlayer.thud()
        stop()
        return setPhase("spoke")
      }
      await speak(index + 1)
      if (round.current !== current) return
    }
    audioPlayer.coins()
    mic.current?.close()
    mic.current = null
    setPhase("won")
  }

  return {
    ready: lines !== null,
    phase,
    step,
    left,
    hasMic,
    line: lines?.[LINES[step]].text ?? "",
    start: () => void start(),
    goQuiet: () => void goQuiet(),
    speakUp: () => {
      broke.current = true
    },
  }
}
