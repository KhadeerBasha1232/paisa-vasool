import { useCallback, useEffect, useRef, useState } from "react"

import { audioPlayer } from "@/lib/audio-player"

/** Past this the player has read the line, and a late voice could talk over their answer */
const TOO_LATE_MS = 4000

/** Speaks lines that are already on the screen. When there is no sound, the words are enough. */
export function usePreparedVoice() {
  const latest = useRef(0)
  /** The last line that really had sound */
  const [heard, setHeard] = useState<string | null>(null)

  const hush = useCallback(() => {
    latest.current++
    audioPlayer.stop()
  }, [])

  const say = useCallback(
    async (url: string) => {
      hush()
      const turn = latest.current
      const asked = Date.now()
      try {
        await audioPlayer.load(url)
        if (turn !== latest.current || Date.now() - asked > TOO_LATE_MS) return
        setHeard(url)
        await audioPlayer.playUrl(url)
      } catch {
        setHeard((last) => (last === url ? null : last))
        // The server may be asleep, and the line can still be read
      }
    },
    [hush]
  )

  useEffect(() => hush, [hush])
  return { say, hush, heard }
}
