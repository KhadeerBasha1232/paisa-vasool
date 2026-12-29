import { useEffect, useState } from "react"
import { RiPlayFill, RiUserVoiceLine } from "@remixicon/react"
import { toast } from "sonner"

import { PillButton } from "@/components/pill-button"
import { RecordButton } from "@/components/record-button"
import { SoundWave } from "@/components/sound-wave"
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
  const [playing, setPlaying] = useState(false)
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

  // The sound must not go on after leaving the page
  useEffect(() => () => audioPlayer.stop(), [])

  const play = async (audio: string) => {
    setPlaying(true)
    try {
      audioPlayer.unlock()
      await audioPlayer.playBase64(audio)
    } catch {
      toast.error(t("toolFailed"))
    } finally {
      setPlaying(false)
    }
  }

  const make = async (clip: Blob) => {
    setBusy(true)
    try {
      const recording = await toWav(clip)
      const { audio } = await toolsApi.hearYourself({ recording, level, move, language })
      setVoice(audio)
      void play(audio)
    } catch (error) {
      toast.error(t(toolErrorKey(error, "ownVoiceWrong")))
    } finally {
      setBusy(false)
    }
  }

  if (!open) {
    return (
      <PillButton tone="light" className="min-h-10 text-sm" onClick={() => setOpen(true)}>
        <RiUserVoiceLine /> {t("ownVoiceTitle")}
      </PillButton>
    )
  }

  return (
    <div className="flex w-full animate-rise-in flex-col items-start gap-3 rounded-lg border bg-card p-4">
      <header className="flex gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-saffron/10 text-[#b84a00]">
          <RiUserVoiceLine className="size-5.5" />
        </span>
        <div className="min-w-0">
          <h3 className="text-lg font-semibold">{t("ownVoiceTitle")}</h3>
          <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
            {t("ownVoiceText")}
          </p>
        </div>
      </header>
      {permission?.language === language && (
        <>
          <blockquote className="w-full heading rounded-lg bg-secondary p-4 text-xl leading-relaxed">
            {permission.text}
          </blockquote>
          <div className="flex flex-wrap gap-2">
            <RecordButton
              busyText={busy ? t("ownVoiceMaking") : null}
              onRecorded={(clip) => void make(clip)}
              className="h-10 text-sm"
            />
            {voice && !busy && (
              <PillButton
                tone="light"
                className="min-h-10 text-sm"
                onClick={() => void play(voice)}
              >
                <RiPlayFill /> {t("ownVoicePlay")}
                {playing && <SoundWave active className="h-4 text-saffron" />}
              </PillButton>
            )}
          </div>
        </>
      )}
      <p className="text-sm leading-relaxed text-muted-foreground">{t("ownVoicePrivacy")}</p>
    </div>
  )
}
