import { useCallback, useEffect, useRef, useState } from "react"
import { toast } from "sonner"

import { useLanguage } from "@/hooks/use-language"
import { voiceRecorder } from "@/lib/voice-recorder"

/** Records one clip outside a call: tap to start, tap again to stop. */
export function useVoiceNote(onRecorded: (clip: Blob) => void) {
  const { t } = useLanguage()
  const [recording, setRecording] = useState(false)
  const handler = useRef(onRecorded)
  useEffect(() => {
    handler.current = onRecorded
  })
  // The microphone must not stay on after leaving the page
  useEffect(() => () => voiceRecorder.close(), [])

  const stop = useCallback(async () => {
    const clip = await voiceRecorder.stop()
    voiceRecorder.close()
    setRecording(false)
    if (clip) handler.current(clip)
  }, [])

  const start = async () => {
    try {
      await voiceRecorder.open()
    } catch {
      toast.error(t("micNeeded"))
      return
    }
    voiceRecorder.start(() => void stop())
    setRecording(true)
  }

  return { recording, toggle: () => void (recording ? stop() : start()) }
}
