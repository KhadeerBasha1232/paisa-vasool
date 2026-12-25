import { RiPhoneFill } from "@remixicon/react"
import { useNavigate } from "react-router"

import { UnknownAvatar } from "@/components/characters/unknown-avatar"
import { useLanguage } from "@/hooks/use-language"
import { CallsLeft } from "@/pages/play/components/calls-left"
import { useCallLimits } from "@/pages/play/hooks/use-call-limits"
import { useStartCall } from "@/pages/play/hooks/use-start-call"
import { useWayBack } from "@/pages/play/hooks/use-way-back"
import type { Briefing } from "@/types/game"

export interface UnknownCallerProps {
  briefing: Briefing
}

/** The scam level starts like the real thing: a ringing phone and no explanation. */
export function UnknownCaller({ briefing }: UnknownCallerProps) {
  const { t } = useLanguage()
  const navigate = useNavigate()
  const { connecting, start } = useStartCall()
  const limits = useCallLimits(briefing.id)
  const back = useWayBack()

  const button =
    "grid size-18 short:size-14 place-items-center rounded-full text-white transition hover:brightness-110 active:scale-90 disabled:opacity-40 outline-none focus-visible:ring-4 focus-visible:ring-ring/60"
  return (
    <section className="mx-auto flex w-full max-w-md animate-pop flex-col items-center gap-5 rounded-xl bg-[#171927] px-6 py-10 text-center text-white short:-mt-6 short:gap-3 short:py-5">
      <p className="rounded-sm bg-[#ffd166] px-3 py-1 text-sm font-semibold text-[#171927]">
        {t("practiceCall")}
      </p>
      <div className="relative">
        <span className="absolute inset-0 animate-ping rounded-full bg-white/10" />
        <UnknownAvatar className="relative size-36 short:size-24" />
      </div>
      <div>
        <p className="text-sm opacity-75">{connecting ? t("connecting") : t("incomingCall")}</p>
        <h1 className="mt-1 heading text-4xl short:text-3xl">{briefing.name}</h1>
        <p className="mt-3 leading-relaxed opacity-85 short:mt-1">{briefing.situation}</p>
      </div>
      <div className="mt-2 flex gap-16">
        <div className="flex flex-col items-center gap-2 text-sm">
          <button
            type="button"
            aria-label={t("decline")}
            onClick={() => void navigate(back)}
            className={`${button} bg-destructive`}
          >
            <RiPhoneFill className="size-8 rotate-135" />
          </button>
          {t("decline")}
        </div>
        <div className="flex flex-col items-center gap-2 text-sm">
          <button
            type="button"
            aria-label={t("pickUp")}
            disabled={connecting || limits?.calls_left === 0}
            onClick={() => void start()}
            className={`${button} animate-ring bg-gain`}
          >
            <RiPhoneFill className="size-8" />
          </button>
          {t("pickUp")}
        </div>
      </div>
      {limits && <CallsLeft limits={limits} className="mt-2" />}
      <p className="text-xs leading-relaxed opacity-70">{t("privacy")}</p>
    </section>
  )
}
