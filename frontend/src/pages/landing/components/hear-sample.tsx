import { useEffect, useState } from "react"
import { RiLoader4Line, RiStopFill, RiVolumeUpFill } from "@remixicon/react"
import { toast } from "sonner"

import { useLanguage } from "@/hooks/use-language"
import { getErrorMessage } from "@/lib/api/api-error"
import { gameApi } from "@/lib/api/game-api"
import { audioPlayer } from "@/lib/audio-player"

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
    <div className="flex flex-col items-center gap-2 lg:items-start">
      <button
        type="button"
        disabled={state === "loading"}
        onClick={() => void play()}
        className="flex h-10 items-center gap-2 rounded-full bg-white/60 px-4 text-sm font-medium ring-1 ring-primary/10 transition outline-none ring-inset hover:bg-white focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-95"
      >
        <Icon className={state === "loading" ? "size-4.5 animate-spin" : "size-4.5"} />
        {t("hearSample", { name: t("demoAutoName") })}
      </button>
      {caption && (
        <p className="max-w-sm animate-rise-in text-sm" role="status">
          “{caption}”
        </p>
      )}
    </div>
  )
}
