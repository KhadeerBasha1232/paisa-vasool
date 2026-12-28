import { useEffect, useState } from "react"
import { RiRestartLine } from "@remixicon/react"
import { toast } from "sonner"

import { CharacterAvatar } from "@/components/characters/character-avatar"
import { RecordButton } from "@/components/record-button"
import { useLanguage } from "@/hooks/use-language"
import { toolsApi } from "@/lib/api/tools-api"
import { audioPlayer } from "@/lib/audio-player"
import { formatRupees } from "@/lib/format-rupees"
import { toolErrorKey } from "@/lib/tool-error"
import { cn } from "@/lib/utils"
import type { GameResult, SecondTry } from "@/types/game"

export interface SayAgainProps {
  level: string
  move: GameResult["missed"][number]
}

/** One more try at the point that was left out, with a new reaction. */
export function SayAgain({ level, move }: SayAgainProps) {
  const { t, language } = useLanguage()
  const [busy, setBusy] = useState(false)
  const [answer, setAnswer] = useState<SecondTry | null>(null)

  // The sound must not go on after leaving the page
  useEffect(() => () => audioPlayer.stop(), [])

  const send = async (recording: Blob) => {
    setBusy(true)
    setAnswer(null)
    try {
      const reply = await toolsApi.sayAgain({ recording, level, move: move.id, language })
      setAnswer(reply)
      if (reply.worked) audioPlayer.chime()
      if (reply.audio) {
        audioPlayer.unlock()
        // The caption is on screen, so silence isn't a problem
        await audioPlayer.playBase64(reply.audio).catch(() => {})
      }
    } catch (error) {
      toast.error(t(toolErrorKey(error, "notHeard")))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col items-start gap-3 rounded-xl border border-saffron/30 bg-[#fff8f0] p-5">
      <h3 className="flex items-center gap-2 text-lg font-semibold">
        <RiRestartLine className="size-5 text-saffron" /> {t("againTitle")}
      </h3>
      <p className="leading-relaxed">{t("againText")}</p>
      <p className="border-s-2 border-saffron ps-3">
        <span className="block text-sm text-muted-foreground">{t("againHint")}</span>“{move.better}”
      </p>
      <RecordButton
 handsFree
        busyText={busy ? t("listening") : null}
        onRecorded={(clip) => void send(clip)}
      />
      {answer && (
        <div role="status" className="flex w-full animate-rise-in flex-col gap-3">
          <p className="text-sm break-words text-muted-foreground">
            {t("you")}: “{answer.said}”
          </p>
          <div className="flex items-end gap-3">
            <CharacterAvatar
              character={level}
              mood={answer.worked ? "hurt" : "annoyed"}
              alive
              className="size-16"
            />
            <p className="min-w-0 rounded-xl border bg-card p-3 leading-relaxed">
              {answer.reaction}
            </p>
          </div>
          <p className={cn("font-semibold", answer.worked && "text-gain")}>
            {answer.worked
              ? t("againWorked", { amount: formatRupees(Math.abs(answer.effect)) })
              : t("againNot", { label: move.label })}
          </p>
        </div>
      )}
    </div>
  )
}
