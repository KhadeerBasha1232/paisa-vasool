import { useCallback, useEffect, useRef, useState } from "react"
import { toast } from "sonner"

import { useLanguage } from "@/hooks/use-language"
import { audioPlayer } from "@/lib/audio-player"
import { voiceRecorder } from "@/lib/voice-recorder"

/**
 * Records one clip outside a call: tap to start, tap again to stop. With `handsFree` it also stops
 * when the player has finished talking.
 */
export function useVoiceNote(onRecorded: (clip: Blob) => void, handsFree = false) {
  const { t } = useLanguage()
  const [recording, setRecording] = useState(false)
  // "asking" covers the time the browser's permission question is open
  const status = useRef<"idle" | "asking" | "recording" | "gone">("idle")
  const latest = useRef({ onRecorded, t })
  useEffect(() => {
    latest.current = { onRecorded, t }
  })

  // The microphone must not stay on after leaving the page
  useEffect(() => {
    status.current = "idle"
    return () => {
      if (status.current === "recording") voiceRecorder.close()
      status.current = "gone"
    }
  }, [])

  const stop = useCallback(async () => {
    if (status.current !== "recording") return
    status.current = "idle"
    setRecording(false)
    const clip = await voiceRecorder.stop()
    voiceRecorder.close()
    if (clip) latest.current.onRecorded(clip)
    else toast.error(latest.current.t("notHeard"))
  }, [])

  /** Nobody spoke, so nothing is sent */
  const giveUp = useCallback(() => {
    if (status.current !== "recording") return
    status.current = "idle"
    setRecording(false)
    voiceRecorder.close()
    toast.error(latest.current.t("notHeard"))
  }, [])

  const start = async () => {
    // The page has one microphone, and another button may be using it
    if (status.current !== "idle" || voiceRecorder.ready) return
    status.current = "asking"
    audioPlayer.stop()
    try {
      await voiceRecorder.open()
    } catch {
      if (status.current === "asking") {
        status.current = "idle"
        toast.error(t("micNeeded"))
      }
      return
    }
    // The player may have left while the browser was still asking
    if (status.current !== "asking") {
      voiceRecorder.close()
      return
    }
    status.current = "recording"
    voiceRecorder.start(
      () => void stop(),
      handsFree ? (spoke) => (spoke ? void stop() : giveUp()) : undefined
    )
    setRecording(true)
  }

  return { recording, toggle: () => void (recording ? stop() : start()) }
}
