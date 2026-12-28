import { useCallback, useEffect } from "react"
import { toast } from "sonner"

import { useLanguage } from "@/hooks/use-language"
import { audioPlayer } from "@/lib/audio-player"

/** Plays one of our recorded lines after a tap. The first time, it may take a second to be made. */
export function usePlayLine() {
  const { t } = useLanguage()
  useEffect(() => () => audioPlayer.stop(), [])
  return useCallback(
    (url: string) => {
      audioPlayer.unlock()
      audioPlayer.playUrl(url).catch(() => toast.error(t("noSound")))
    },
    [t]
  )
}
