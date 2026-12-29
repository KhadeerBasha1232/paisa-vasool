import { useEffect, useState } from "react"
import { RiLoader4Line, RiStopFill, RiVolumeUpFill } from "@remixicon/react"
import { toast } from "sonner"

import { useLanguage } from "@/hooks/use-language"
import { errorKey } from "@/lib/error-key"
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
      toast.error(t(errorKey(error)))
    } finally {
      setState("idle")
      setCaption("")
    }
  }

  const Icon =
    state === "loading" ? RiLoader4Line : state === "playing" ? RiStopFill : RiVolumeUpFill
  return (
    <>
      <button
        type="button"
        disabled={state === "loading"}
        onClick={() => void play()}
        className="flex min-w-40 flex-1 items-center gap-1.5 rounded-sm py-1.5 text-start text-sm font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <Icon
          className={cn("size-5 shrink-0 text-saffron", state === "loading" && "animate-spin")}
        />
        {t("hearSample", { name: t("demoAutoName") })}
      </button>
      {caption && (
        <p className="order-last max-w-sm basis-full animate-rise-in" role="status">
          “{caption}”
        </p>
      )}
    </>
  )
}
