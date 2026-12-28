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
  /** Sends the clip when the player stops talking. Leave it out where people pause to think. */
  handsFree?: boolean
  className?: string
}

/** Tap to speak, tap again to stop. */
export function RecordButton({ busyText, onRecorded, type, handsFree, className }: RecordButtonProps) {
  const { t } = useLanguage()
  const { recording, toggle } = useVoiceNote(onRecorded, handsFree)
  const Icon = busyText ? RiLoader4Line : recording ? RiStopFill : RiMicFill
  const button = (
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
  if (!handsFree) return button
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
      {button}
      {recording && (
        <p className="text-sm text-muted-foreground" role="status">
          {t("micSends")}
        </p>
      )}
    </div>
  )
}
