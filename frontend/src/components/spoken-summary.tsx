import { useEffect, useState } from "react"
import { RiLoader4Line, RiVolumeUpLine } from "@remixicon/react"
import { toast } from "sonner"

import { PillButton } from "@/components/pill-button"
import { UnderTheHood } from "@/components/under-the-hood"
import { useLanguage } from "@/hooks/use-language"
import { toolsApi } from "@/lib/api/tools-api"
import { audioPlayer } from "@/lib/audio-player"
import { toolErrorKey } from "@/lib/tool-error"
import type { SpokenSummaryAnswer, SummaryFigures } from "@/types/tools"

/** Reads a few figures aloud. Only the figures leave the device, never a name. */
export function SpokenSummary({ about }: { about: SummaryFigures }) {
  const { t, language } = useLanguage()
  const [busy, setBusy] = useState(false)
  const [answer, setAnswer] = useState<(SpokenSummaryAnswer & { about: string }) | null>(null)
  // An answer about older figures is never shown beside new ones
  const current = JSON.stringify([about, language])
  const shown = answer?.about === current ? answer : null
  useEffect(() => () => audioPlayer.stop(), [])

  const play = (audio: string | null) => {
    if (audio) void audioPlayer.playBase64(audio).catch(() => {})
  }

  async function hear() {
    audioPlayer.unlock()
    if (shown) return play(shown.audio)
    setBusy(true)
    try {
      const made = await toolsApi.speakSummary(about, language)
      setAnswer({ ...made, about: current })
      play(made.audio)
    } catch (error) {
      toast.error(t(toolErrorKey(error)))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex w-full flex-col items-start gap-3">
      <PillButton
        tone="light"
        className="h-auto min-h-12 py-2"
        disabled={busy}
        onClick={() => void hear()}
      >
        {busy ? <RiLoader4Line className="animate-spin" /> : <RiVolumeUpLine />}
        {t("hearSummary")}
      </PillButton>
      <p className="text-sm text-muted-foreground">{t("hearNote")}</p>
      {shown && (
        <>
          <p role="status" className="w-full rounded-xl bg-secondary p-4 text-lg leading-relaxed">
            {shown.text}
          </p>
          <UnderTheHood steps={shown.steps} />
        </>
      )}
    </div>
  )
}
