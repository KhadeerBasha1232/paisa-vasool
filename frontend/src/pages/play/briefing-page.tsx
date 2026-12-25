import { RiArrowLeftLine, RiPhoneFill } from "@remixicon/react"
import { Link } from "react-router"

import { CharacterAvatar } from "@/components/characters/character-avatar"
import { PillButton } from "@/components/pill-button"
import { useLanguage } from "@/hooks/use-language"
import { CallsLeft } from "@/pages/play/components/calls-left"
import { FactList } from "@/pages/play/components/fact-list"
import { UnknownCaller } from "@/pages/play/components/unknown-caller"
import { useCallLimits } from "@/pages/play/hooks/use-call-limits"
import { useGame } from "@/pages/play/hooks/use-game"
import { useStartCall } from "@/pages/play/hooks/use-start-call"
import { paths } from "@/routes/paths"
import type { Briefing } from "@/types/game"

function Negotiation({ briefing }: { briefing: Briefing }) {
  const { t } = useLanguage()
  const { connecting, start } = useStartCall()
  const limits = useCallLimits(briefing.id)

  return (
    <div className="mt-2 grid grid-cols-1 gap-8 lg:mt-8 lg:grid-cols-2 lg:gap-16 short:mt-1">
      <div className="flex min-w-0 flex-col gap-6 short:gap-4">
        <header className="group flex flex-col items-center gap-3 text-center lg:items-start lg:text-start short:gap-2">
          <CharacterAvatar
            character={briefing.id}
            mood="warm"
            className="size-36 animate-pop ring-4 ring-white/70 lg:size-48 short:size-28"
          />
          <p className="font-medium">
            {briefing.character.name} · {briefing.character.role}
          </p>
          <h1 className="heading text-4xl lg:text-5xl short:text-4xl">{briefing.title}</h1>
          <p className="text-lg leading-relaxed short:text-base">{briefing.situation}</p>
        </header>

        {/* Stays in reach at the bottom of a phone screen */}
        <div className="fixed inset-x-0 bottom-0 z-10 border-t bg-background/95 px-5 py-4 backdrop-blur lg:static lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
          <div className="mx-auto flex max-w-xl flex-col gap-2 lg:mx-0 lg:max-w-md">
            <PillButton
              className="h-14 w-full text-lg"
              disabled={connecting || limits?.calls_left === 0}
              onClick={() => void start()}
            >
              <RiPhoneFill className={connecting ? "animate-ring" : undefined} />
              {connecting ? t("connecting") : t("startCall")}
            </PillButton>
            {limits && <CallsLeft limits={limits} className="text-center lg:text-start" />}
            <p className="text-center text-xs leading-relaxed text-muted-foreground lg:text-start lg:text-sm">
              {t("privacy")}
            </p>
          </div>
        </div>
      </div>

      <div className="flex min-w-0 animate-rise-in flex-col gap-6 short:gap-4">
        <section className="relative isolate overflow-hidden rounded-xl bg-primary p-6 text-primary-foreground short:p-4">
          <div className="absolute -end-12 -top-16 -z-10 size-48 rounded-full bg-linear-to-br from-saffron to-periwinkle opacity-50 blur-3xl" />
          <h2 className="text-sm opacity-80">{t("yourGoal")}</h2>
          <p className="mt-1 text-xl leading-snug">{briefing.goal}</p>
        </section>
        <section className="flex flex-col gap-3">
          <h2 className="font-semibold">{t("useThese")}</h2>
          <FactList facts={briefing.facts} />
        </section>
      </div>
    </div>
  )
}

export default function BriefingPage() {
  const { t } = useLanguage()
  const { briefing } = useGame()
  const isScam = briefing?.kind === "scam"

  return (
    <main
      className={`mx-auto w-full max-w-6xl flex-1 px-5 pt-2 lg:px-8 lg:pt-6 lg:pb-16 short:pt-0 short:pb-6 ${isScam ? "pb-16" : "pb-48"}`}
    >
      <Link
        to={paths.levels}
        className="group flex w-fit items-center gap-1 py-2 font-medium transition-transform active:scale-95"
      >
        <RiArrowLeftLine className="size-5 transition-transform group-hover:-translate-x-1" />{" "}
        {t("back")}
      </Link>
      {briefing &&
        (isScam ? <UnknownCaller briefing={briefing} /> : <Negotiation briefing={briefing} />)}
    </main>
  )
}
