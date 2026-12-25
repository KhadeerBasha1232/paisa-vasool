import { RiArrowLeftLine, RiPhoneFill } from "@remixicon/react"
import { Link, useNavigate } from "react-router"

import { LandlordAvatar } from "@/components/landlord-avatar"
import { PillButton } from "@/components/pill-button"
import { useAuth } from "@/hooks/use-auth"
import { useLanguage } from "@/hooks/use-language"
import { FactList } from "@/pages/play/components/fact-list"
import { useBriefing } from "@/pages/play/hooks/use-briefing"
import { useCallLimits } from "@/pages/play/hooks/use-call-limits"
import { useGame } from "@/pages/play/hooks/use-game"
import { paths } from "@/routes/paths"

export default function BriefingPage() {
  const { t } = useLanguage()
  const { phase, startCall } = useGame()
  const navigate = useNavigate()
  const briefing = useBriefing("landlord")
  const connecting = phase === "connecting"
  const { account } = useAuth()
  const limits = useCallLimits()
  const noCallsLeft = limits?.calls_left === 0

  const call = async () => {
    if (await startCall()) navigate(paths.landlordCall)
  }

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-5 pt-2 pb-44 lg:px-8 lg:pt-10 lg:pb-16">
      <Link to={paths.levels} className="flex w-fit items-center gap-1 py-2 font-medium">
        <RiArrowLeftLine className="size-5" /> {t("back")}
      </Link>

      {briefing && (
        <div className="mt-2 grid grid-cols-1 gap-8 lg:mt-8 lg:grid-cols-2 lg:gap-16">
          <div className="flex min-w-0 flex-col gap-6">
            <header className="flex flex-col items-center gap-3 text-center lg:items-start lg:text-start">
              <LandlordAvatar mood="warm" className="size-32 lg:size-44" />
              <p className="font-medium">
                {briefing.character.name} · {briefing.character.role}
              </p>
              <h1 className="heading text-4xl lg:text-5xl">{briefing.title}</h1>
              <p className="text-lg leading-relaxed">{briefing.situation}</p>
            </header>

            {/* Stays in reach at the bottom of a phone screen */}
            <div className="fixed inset-x-0 bottom-0 z-10 border-t bg-background/95 px-5 py-4 backdrop-blur lg:static lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
              <div className="mx-auto flex max-w-xl flex-col gap-2 lg:mx-0 lg:max-w-md">
                <PillButton
                  className="h-14 w-full text-lg"
                  disabled={connecting || noCallsLeft}
                  onClick={() => void call()}
                >
                  <RiPhoneFill /> {connecting ? t("connecting") : t("startCall")}
                </PillButton>
                {limits && (
                  <p className="text-center text-sm font-medium lg:text-start" role="status">
                    {noCallsLeft && account
                      ? t("memberLimit")
                      : t("callsLeft", { count: limits.calls_left })}
                    {!account && (
                      <>
                        {" · "}
                        <Link to={paths.signup} className="underline underline-offset-4">
                          {t("guestMore", { count: limits.member_calls })}
                        </Link>
                      </>
                    )}
                  </p>
                )}
                <p className="text-center text-xs leading-relaxed text-muted-foreground lg:text-start lg:text-sm">
                  {t("privacy")}
                </p>
              </div>
            </div>
          </div>

          <div className="flex min-w-0 flex-col gap-6">
            <section className="rounded-xl bg-primary p-6 text-primary-foreground">
              <h2 className="text-sm opacity-80">{t("yourGoal")}</h2>
              <p className="mt-1 text-xl leading-snug">{briefing.goal}</p>
            </section>
            <section className="flex flex-col gap-3">
              <h2 className="font-semibold">{t("useThese")}</h2>
              <FactList facts={briefing.facts} />
            </section>
          </div>
        </div>
      )}
    </main>
  )
}
