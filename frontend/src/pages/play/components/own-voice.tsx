import { useEffect, useState } from "react"
import { RiPlayFill, RiUserVoiceLine } from "@remixicon/react"
import { toast } from "sonner"

import { PillButton } from "@/components/pill-button"
import { RecordButton } from "@/components/record-button"
import { useLanguage } from "@/hooks/use-language"
import { toolsApi } from "@/lib/api/tools-api"
import { audioPlayer } from "@/lib/audio-player"
import { toolErrorKey } from "@/lib/tool-error"
import { toWav } from "@/lib/wav"

export interface OwnVoiceProps {
  level: string
  move: string
}

/** Speaks a winning line in the player's own voice, after they read a permission line aloud. */
export function OwnVoice({ level, move }: OwnVoiceProps) {
  const { t, language } = useLanguage()
  const [open, setOpen] = useState(false)
  const [permission, setPermission] = useState<{ language: string; text: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const [voice, setVoice] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    const controller = new AbortController()
    toolsApi
      .permissionLine(language, controller.signal)
      .then(({ text }) => setPermission({ language, text }))
      .catch(() => {
        if (!controller.signal.aborted) toast.error(t("toolFailed"))
      })
    return () => controller.abort()
  }, [open, language, t])

  const play = (audio: string) => {
    audioPlayer.unlock()
    void audioPlayer.playBase64(audio).catch(() => toast.error(t("toolFailed")))
  }

  const make = async (clip: Blob) => {
    setBusy(true)
    try {
      const recording = await toWav(clip)
      const { audio } = await toolsApi.hearYourself({ recording, level, move, language })
      setVoice(audio)
      play(audio)
    } catch (error) {
      toast.error(t(toolErrorKey(error, "ownVoiceWrong")))
    } finally {
      setBusy(false)
    }
  }

  if (!open) {
    return (
      <PillButton tone="light" className="h-10 text-sm" onClick={() => setOpen(true)}>
        <RiUserVoiceLine /> {t("ownVoiceTitle")}
      </PillButton>
    )
  }

  return (
    <div className="flex w-full animate-rise-in flex-col items-start gap-3 rounded-lg border bg-card p-4">
      <header>
        <h3 className="font-semibold">{t("ownVoiceTitle")}</h3>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{t("ownVoiceText")}</p>
      </header>
      {permission?.language === language && (
        <>
          <blockquote className="w-full border-s-2 border-saffron ps-3 text-lg leading-relaxed">
            {permission.text}
          </blockquote>
          <div className="flex flex-wrap gap-2">
            <RecordButton
              busyText={busy ? t("ownVoiceMaking") : null}
              onRecorded={(clip) => void make(clip)}
              className="h-10 text-sm"
            />
            {voice && !busy && (
              <PillButton tone="light" className="h-10 text-sm" onClick={() => play(voice)}>
                <RiPlayFill /> {t("ownVoicePlay")}
              </PillButton>
            )}
          </div>
        </>
      )}
      <p className="text-sm leading-relaxed text-muted-foreground">{t("ownVoicePrivacy")}</p>
    </div>
  )
}
