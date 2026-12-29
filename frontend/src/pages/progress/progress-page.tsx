import { RiArrowRightLine } from "@remixicon/react"

import { BadgeShelf } from "@/components/badge-shelf"
import { BeforeAfter } from "@/components/before-after"
import { Ornament } from "@/components/ornament"
import { PassportCard } from "@/components/passport-card"
import { PillLink } from "@/components/pill-link"
import { PlayerSummary } from "@/components/player-summary"
import { SharedTotal } from "@/components/shared-total"
import { SkillMap } from "@/components/skill-map"
import { useAuth } from "@/hooks/use-auth"
import { useLanguage } from "@/hooks/use-language"
import { useProgress } from "@/hooks/use-progress"
import { formatRupees } from "@/lib/format-rupees"
import { MoneyJar } from "@/pages/progress/components/money-jar"
import { OutcomeList } from "@/pages/progress/components/outcome-list"
import { PaisaStoryBanner } from "@/pages/progress/components/paisa-story-banner"
import { WeeklyReport } from "@/pages/progress/components/weekly-report"
import { paths } from "@/routes/paths"

/** The money jar, the badges and everything won so far. */
export default function ProgressPage() {
  const { t } = useLanguage()
  const { account, loading } = useAuth()
  const { saved } = useProgress()

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-10 px-5 pt-4 pb-16 lg:px-8 lg:pt-10">
      <header className="flex animate-rise-in flex-col items-center gap-3 text-center">
        <Ornament className="text-white" />
        <h1 className="heading text-4xl sm:text-5xl">{t("jarTitle")}</h1>
        <p className="max-w-xl text-lg leading-relaxed text-balance">{t("jarText")}</p>
      </header>

      <MoneyJar />
      <WeeklyReport />
      <OutcomeList />

      {account ? (
        <PlayerSummary account={account} />
      ) : (
        saved > 0 && (
          <p className="text-center text-lg">
            {t("practiceSavings")}: <strong>{formatRupees(saved)}</strong>
          </p>
        )
      )}

      <SharedTotal />
      <BeforeAfter />
      <SkillMap />
      <PassportCard />
      <PaisaStoryBanner />

      <section className="flex flex-col gap-5">
        <h2 className="heading text-3xl">{t("badgesTitle")}</h2>
        {!account && !loading && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-4">
            <p className="font-medium">{t("badgesGuest")}</p>
            <PillLink to={paths.signup} className="min-h-10 text-sm">
              {t("signup")}
            </PillLink>
          </div>
        )}
        <BadgeShelf earned={account?.badges ?? []} />
      </section>

      <PillLink to={paths.levels} className="mx-auto min-h-14 px-8 text-lg">
        {t("playFree")} <RiArrowRightLine />
      </PillLink>
    </main>
  )
}
