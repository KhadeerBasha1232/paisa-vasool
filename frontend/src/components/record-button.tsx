import { RiLoader4Line, RiMicFill, RiStopFill } from "@remixicon/react"

import { PillButton } from "@/components/pill-button"
import { SoundWave } from "@/components/sound-wave"
import { useLanguage } from "@/hooks/use-language"
import { useVoiceNote } from "@/hooks/use-voice-note"
import { cn } from "@/lib/utils"

export interface RecordButtonProps {
  /** Shown instead of the button's text while the clip is being used */
  busyText: string | null
  onRecorded: (clip: Blob) => void
  type?: "button"
  className?: string
}

/** Tap to speak, tap again to stop. */
export function RecordButton({ busyText, onRecorded, type, className }: RecordButtonProps) {
  const { t } = useLanguage()
  const { recording, toggle } = useVoiceNote(onRecorded)
  const Icon = busyText ? RiLoader4Line : recording ? RiStopFill : RiMicFill
  return (
    <PillButton
      tone={recording ? "danger" : "dark"}
      type={type}
      disabled={busyText !== null}
      onClick={toggle}
      className={className}
    >
      <Icon className={cn(busyText && "animate-spin")} />
      {busyText ?? (recording ? t("stopSpeaking") : t("startSpeaking"))}
      {recording && <SoundWave active className="h-4" />}
    </PillButton>
  )
}
