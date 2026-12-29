import { useState } from "react"
import { RiArrowLeftLine, RiPhoneFill } from "@remixicon/react"
import { Link } from "react-router"

import { CharacterAvatar } from "@/components/characters/character-avatar"
import { PillButton } from "@/components/pill-button"
import { useLanguage } from "@/hooks/use-language"
import { useProgress } from "@/hooks/use-progress"
import type { LanguageCode } from "@/lib/languages"
import { MIXED_LEVEL } from "@/lib/mixed-languages"
import { hardModeOpen } from "@/lib/scoring"
import { cn } from "@/lib/utils"
import { CaseBriefing } from "@/pages/play/components/case-briefing"
import { CallsLeft } from "@/pages/play/components/calls-left"
import { ChallengerBanner } from "@/pages/play/components/challenger-banner"
import { DuelSetup } from "@/pages/play/components/duel-setup"
import { FactList } from "@/pages/play/components/fact-list"
import { HardModeSwitch } from "@/pages/play/components/hard-mode-switch"
import { MadeBriefing } from "@/pages/play/components/made-briefing"
import { OwnSituationForm } from "@/pages/play/components/own-situation-form"
import { TheirLanguage } from "@/pages/play/components/their-language"
import { UnknownCaller } from "@/pages/play/components/unknown-caller"
import { useCallLimits } from "@/pages/play/hooks/use-call-limits"
import { useGame } from "@/pages/play/hooks/use-game"
import { useStartCall } from "@/pages/play/hooks/use-start-call"
import { useWayBack } from "@/pages/play/hooks/use-way-back"
import type { Briefing } from "@/types/game"

function Negotiation({ briefing }: { briefing: Briefing }) {
  const { t, language } = useLanguage()
  const { duel, setDuel, challenger, made, moneyCase, room } = useGame()
  const { connecting, start } = useStartCall()
  const limits = useCallLimits(briefing.id)
  const { best } = useProgress()
  const [hard, setHard] = useState(false)
  const [theirs, setTheirs] = useState<LanguageCode | null>(null)
  const isOwn = briefing.kind === "own"
  const { character, partner } = briefing
  const people = partner ? [character, partner] : [character]

  return (
    <div className="mt-2 grid grid-cols-1 gap-8 lg:mt-8 lg:grid-cols-2 lg:gap-16 short:mt-1">
      <div className="flex min-w-0 flex-col gap-6 short:gap-4">
        {challenger && <ChallengerBanner challenger={challenger} />}
        <header className="group flex flex-col items-center gap-3 text-center lg:items-start lg:text-start short:gap-2">
          <span className="flex -space-x-8">
            {people.map((person, index) => (
              <CharacterAvatar
                key={person.name}
                character={index ? "partner" : briefing.id}
                mood="warm"
                alive
                className="size-36 animate-pop ring-4 ring-white/70 lg:size-52 short:size-32"
              />
            ))}
          </span>
          {people.map((person) => (
            <p key={person.name} className="-mb-1 font-medium">
              {person.name} · {person.role}
            </p>
          ))}
          <h1 className="mt-1 heading text-4xl lg:text-5xl short:text-4xl">
            {moneyCase?.topic || made?.topic || briefing.title}
          </h1>
          <p className="text-lg leading-relaxed short:text-base">
            {moneyCase ? t("rehearseText") : made ? t("makeFor") : briefing.situation}
          </p>
        </header>

        {/* Stays in reach at the bottom of a phone screen */}
        {!isOwn && (
          <div className="fixed inset-x-0 bottom-0 z-10 border-t bg-background/95 px-5 py-2.5 backdrop-blur lg:static lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
            <div className="mx-auto flex max-w-xl flex-col gap-1.5 lg:mx-0 lg:max-w-md lg:gap-2">
              <PillButton
                className="min-h-12 w-full text-lg lg:min-h-14"
                disabled={connecting || (!room && limits?.calls_left === 0)}
                onClick={() =>
                  void start({ hard, theirs: theirs && theirs !== language ? theirs : undefined })
                }
              >
                <RiPhoneFill className={connecting ? "animate-ring" : undefined} />
                {connecting ? t("connecting") : t("startCall")}
              </PillButton>
              {limits && !room && (
                <CallsLeft limits={limits} className="text-center lg:text-start" />
              )}
              <p className="hidden text-sm leading-relaxed text-muted-foreground lg:block">
                {t("privacy")}
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="flex min-w-0 animate-rise-in flex-col gap-6 short:gap-4">
        <section className="relative isolate overflow-hidden rounded-xl bg-primary p-6 text-primary-foreground short:p-4">
          <div className="absolute -end-12 -top-16 -z-10 size-48 rounded-full bg-linear-to-br from-saffron to-periwinkle opacity-50 blur-3xl" />
          <h2 className="text-sm opacity-80">{t("yourGoal")}</h2>
          <p className="mt-1 text-xl leading-snug">{briefing.goal}</p>
        </section>
        {moneyCase && (
          <CaseBriefing
            item={moneyCase}
            busy={connecting}
            noCallsLeft={limits?.calls_left === 0}
            onStart={(own) => void start({ own })}
          />
        )}
        {made && (
          <MadeBriefing
            challenge={made}
            busy={connecting}
            noCallsLeft={limits?.calls_left === 0}
            onStart={(own) => void start({ own })}
          />
        )}
        {isOwn && !moneyCase && !made && (
          <OwnSituationForm
            busy={connecting}
            noCallsLeft={limits?.calls_left === 0}
            onStart={(own) => void start({ own })}
          />
        )}
        {isOwn && limits && <CallsLeft limits={limits} />}
        {!moneyCase && !made && (
          <section className="flex flex-col gap-3">
            <h2 className="font-semibold">{t("useThese")}</h2>
            <FactList facts={briefing.facts} />
          </section>
        )}
        {!isOwn && !room && (
          <section className="flex flex-col gap-3">
            {briefing.id === MIXED_LEVEL && !duel && (
              <TheirLanguage value={theirs} onChange={setTheirs} />
            )}
            <HardModeSwitch on={hard} open={hardModeOpen(best[briefing.id])} onChange={setHard} />
            <DuelSetup duel={duel} onChange={setDuel} />
          </section>
        )}
        <p
          className={cn(
            "text-sm leading-relaxed text-muted-foreground",
            !isOwn && "text-center lg:hidden"
          )}
        >
          {t("privacy")}
        </p>
      </div>
    </div>
  )
}

export default function BriefingPage() {
  const { t } = useLanguage()
  const { briefing } = useGame()
  const back = useWayBack()
  // Only a negotiation has a bar fixed to the bottom of the screen
  const hasBar = briefing?.kind === "negotiation"

  return (
    <main
      className={cn(
        "mx-auto w-full max-w-6xl flex-1 px-5 pt-2 lg:px-8 lg:pt-6 lg:pb-16 short:pt-0 short:pb-6",
        hasBar ? "pb-32" : "pb-16"
      )}
    >
      <Link
        to={back}
        className="group flex w-fit items-center gap-1 py-2 font-medium transition-transform active:scale-95"
      >
        <RiArrowLeftLine className="size-5 transition-transform group-hover:-translate-x-1" />{" "}
        {t("back")}
      </Link>
      {briefing &&
        (briefing.kind === "scam" ? (
          <UnknownCaller briefing={briefing} />
        ) : (
          <Negotiation briefing={briefing} />
        ))}
    </main>
  )
}
