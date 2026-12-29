import { RiVolumeUpLine } from "@remixicon/react"

import { PillButton } from "@/components/pill-button"
import { useContent, useContentIn } from "@/hooks/use-content"
import { useLanguage } from "@/hooks/use-language"
import { usePlayLine } from "@/hooks/use-play-line"
import { pageLanguage, type LanguageCode } from "@/lib/languages"
import type { PreparedLine } from "@/types/tools"

type Lines = Partial<Record<string, PreparedLine>>

export interface SayLineProps {
  /** A line from backend/content/pocket */
  line: string
  /** The language to say it in. The player's own is shown above it when it's another one. */
  language: LanguageCode
}

/** A question the phone can ask for the player. The words stay on screen if the sound fails. */
export function SayLine({ line, language: theirs }: SayLineProps) {
  const { t, language } = useLanguage()
  const mine = useContent<Lines>("pocket")?.[line]
  const other = useContentIn<Lines>("pocket", theirs)?.[line]
  const say = usePlayLine()
  if (!other) return null
  return (
    <div className="flex w-full flex-col items-start gap-2 border-s-2 border-gain ps-3">
      {theirs !== language && <p className="text-sm text-muted-foreground">{mine?.text}</p>}
      <p className="text-lg leading-snug" lang={pageLanguage(theirs)}>
        “{other.text}”
      </p>
      <PillButton
        type="button"
        tone="light"
        className="min-h-10 text-sm"
        onClick={() => say(other.audio_url)}
      >
        <RiVolumeUpLine /> {t("coachHear")}
      </PillButton>
    </div>
  )
}
