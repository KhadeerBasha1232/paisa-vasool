import { useState } from "react"
import { RiCloseLine, RiVolumeUpLine } from "@remixicon/react"
import { toast } from "sonner"

import { PillButton } from "@/components/pill-button"
import { useLanguage, type TextKey } from "@/hooks/use-language"
import { audioPlayer } from "@/lib/audio-player"
import { toolErrorKey } from "@/lib/tool-error"
import { useGame } from "@/pages/play/hooks/use-game"
import { TextTurnForm } from "@/pages/play/components/text-turn-form"
import type { Hint } from "@/types/game"

export interface CoachPanelProps {
  hint: Hint
  onClose: () => void
}

/** A line the player could say, why it helps, and a place to try it that nobody else hears. */
export function CoachPanel({ hint, onClose }: CoachPanelProps) {
  const { t } = useLanguage()
  const { hearHint, practise } = useGame()
  const [busy, setBusy] = useState(false)
  const [open, setOpen] = useState(false)
  const [worked, setWorked] = useState<boolean | null>(null)

  async function hear() {
    audioPlayer.unlock()
    audioPlayer.stop()
    setBusy(true)
    try {
      const audio = await hearHint()
      // The line is on the screen, so the call goes on without the sound
      if (audio) void audioPlayer.playBase64(audio).catch(() => {})
      else toast.info(t("toolFailed"))
    } finally {
      setBusy(false)
    }
  }

  async function send(words: string) {
    setBusy(true)
    setWorked(null)
    try {
      setWorked(await practise(words))
    } catch (error) {
      toast.error(t(toolErrorKey(error, "notHeard")))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section
      aria-label={t("coachMe")}
      className="max-h-[40svh] w-full animate-rise-in overflow-y-auto rounded-lg border border-saffron/40 bg-[#fff6ec] px-4 py-2.5 text-start leading-snug"
    >
      <div className="flex items-start gap-2" role="status">
        <div className="min-w-0 flex-1">
          {hint.barrier && (
            <p className="mb-1.5 text-sm">{t(`coach_${hint.barrier}` as TextKey)}</p>
          )}
          <p>
            <span className="text-sm font-semibold text-[#b84a00]">{t("tryThis")}: </span>“
            {hint.text}”
          </p>
          {hint.meaning && <p className="mt-1 text-sm text-muted-foreground">{hint.meaning}</p>}
        </div>
        <button
          type="button"
          aria-label={t("hide")}
          onClick={onClose}
          className="-me-2 grid size-9 shrink-0 place-items-center rounded-full outline-none hover:bg-saffron/15 focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <RiCloseLine className="size-5" />
        </button>
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        <PillButton
          tone="light"
          className="min-h-9 px-3 text-sm"
          disabled={busy}
          onClick={() => void hear()}
        >
          <RiVolumeUpLine /> {t("coachHear")}
        </PillButton>
        <PillButton
          tone="light"
          className="min-h-9 px-3 text-sm"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {t("coachPractise")}
        </PillButton>
      </div>
      {open && (
        <div className="mt-2.5 flex flex-col gap-2">
          <p className="text-sm text-muted-foreground">{t("coachPrivate")}</p>
          <TextTurnForm
            placeholder={t("typeHere")}
            sendLabel={t("send")}
            disabled={busy}
            onSend={(words) => void send(words)}
          />
          {worked !== null && (
            <p role="status" className={worked ? "font-semibold text-gain" : "font-medium"}>
              {t(worked ? "coachReady" : "coachNotYet")}
            </p>
          )}
        </div>
      )}
    </section>
  )
}
