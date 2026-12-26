import { RiLoader4Line, RiPhoneFill } from "@remixicon/react"

import { UnknownAvatar } from "@/components/characters/unknown-avatar"
import { useLanguage } from "@/hooks/use-language"
import { LiveLines } from "@/pages/live-call/components/live-lines"
import type { LiveStage } from "@/pages/live-call/hooks/use-live-call"
import { CallTimer } from "@/pages/play/components/call-timer"
import type { LiveLine } from "@/types/live-call"

export interface LiveScreenProps {
  stage: LiveStage
  speaking: boolean
  lines: LiveLine[]
  onHangUp: () => void
}

/** The phone during a live call. There is nothing to press but the red button. */
export function LiveScreen({ stage, speaking, lines, onHangUp }: LiveScreenProps) {
  const { t } = useLanguage()
  const status = {
    calling: t("connecting"),
    judging: t("liveJudging"),
    talking: speaking ? t("liveSpeaking") : t("listening"),
    ready: "",
    done: "",
  }[stage]
  return (
    <section className="mx-auto flex h-[min(40rem,calc(100svh-9rem))] min-h-96 w-full max-w-md animate-pop flex-col items-center gap-4 rounded-xl bg-[#171927] px-5 py-6 text-center text-white">
      <p className="rounded-sm bg-[#ffd166] px-3 py-1 text-sm font-semibold text-[#171927]">
        {t("practiceCall")}
      </p>
      <div className="flex w-full items-center gap-4 text-start">
        <span className="relative shrink-0">
          {speaking && <span className="absolute inset-0 animate-ping rounded-full bg-white/15" />}
          <UnknownAvatar className="relative size-16" />
        </span>
        <div className="min-w-0">
          <h1 className="heading text-2xl">{t("liveTitle")}</h1>
          <p className="flex flex-wrap items-center gap-x-2 text-sm opacity-80" role="status">
            {stage === "judging" && <RiLoader4Line className="size-4 animate-spin" />}
            {status}
            {stage === "talking" && <CallTimer />}
          </p>
        </div>
      </div>
      <LiveLines lines={lines} />
      {stage !== "judging" && (
        <button
          type="button"
          aria-label={t("hangUp")}
          onClick={onHangUp}
          className="grid size-16 shrink-0 place-items-center rounded-full bg-destructive transition outline-none hover:brightness-110 focus-visible:ring-4 focus-visible:ring-ring/60 active:scale-90"
        >
          <RiPhoneFill className="size-7 rotate-135" />
        </button>
      )}
    </section>
  )
}
