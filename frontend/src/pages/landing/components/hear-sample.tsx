import { useEffect, useState } from "react"
import { RiLoader4Line, RiStopFill, RiVolumeUpFill } from "@remixicon/react"
import { toast } from "sonner"

import { PillButton } from "@/components/pill-button"
import { useLanguage } from "@/hooks/use-language"
import { getErrorMessage } from "@/lib/api/api-error"
import { gameApi } from "@/lib/api/game-api"
import { audioPlayer } from "@/lib/audio-player"
import { cn } from "@/lib/utils"

/** Plays one real line, so visitors hear a character before they call anyone. */
export function HearSample() {
  const { language, t } = useLanguage()
  const [state, setState] = useState<"idle" | "loading" | "playing">("idle")
  const [caption, setCaption] = useState("")

  useEffect(() => () => audioPlayer.stop(), [])

  const play = async () => {
    if (state === "playing") {
      audioPlayer.stop()
      return
    }
    audioPlayer.unlock()
    setState("loading")
    try {
      const { text, audio_url: url } = await gameApi.sample(language)
      if (!url) throw new Error(t("loadFailed"))
      await audioPlayer.load(url)
      setCaption(text)
      setState("playing")
      await audioPlayer.playUrl(url)
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setState("idle")
      setCaption("")
    }
  }

  const Icon =
    state === "loading" ? RiLoader4Line : state === "playing" ? RiStopFill : RiVolumeUpFill
  return (
    <>
      <PillButton
        tone="light"
        disabled={state === "loading"}
        onClick={() => void play()}
        className="h-auto min-h-13 max-w-full px-4 py-2 text-base whitespace-normal sm:min-h-14 sm:px-7 sm:text-lg short:min-h-12 short:px-6 short:text-base"
      >
        <Icon className={cn(state === "loading" && "animate-spin")} />
        {t("hearSample", { name: t("demoAutoName") })}
      </PillButton>
      {caption && (
        <p className="order-last max-w-sm basis-full animate-rise-in text-sm" role="status">
          “{caption}”
        </p>
      )}
    </>
  )
}
