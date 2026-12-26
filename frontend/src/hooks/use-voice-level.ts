import { useEffect, useRef } from "react"

import { audioPlayer } from "@/lib/audio-player"

/** Keeps the --voice variable of an element at the loudness of the voice, so a face inside can talk. */
export function useVoiceLevel<T extends HTMLElement>() {
  const element = useRef<T>(null)

  useEffect(() => {
    let frame = 0
    let voice = 0
    const update = () => {
      voice = voice * 0.7 + audioPlayer.level() * 0.3
      element.current?.style.setProperty("--voice", voice.toFixed(3))
      frame = requestAnimationFrame(update)
    }
    frame = requestAnimationFrame(update)
    return () => cancelAnimationFrame(frame)
  }, [])

  return element
}
