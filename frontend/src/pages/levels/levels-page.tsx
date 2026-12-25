import { DailyChallenge } from "@/components/daily-challenge"
import { LanguagePicker } from "@/components/language-picker"
import { LevelGrid } from "@/components/level-grid"
import { PlayerSummary } from "@/components/player-summary"
import { OwnSituationCard } from "@/components/own-situation-card"
import { useAuth } from "@/hooks/use-auth"
import { useLanguage } from "@/hooks/use-language"

export default function LevelsPage() {
  const { t } = useLanguage()
  const { account } = useAuth()

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 pt-4 pb-16 lg:px-8 lg:pt-10">
      <header className="flex animate-rise-in flex-col items-center gap-6 text-center">
        <h1 className="heading text-4xl sm:text-5xl">{t("chooseLevel")}</h1>
        <LanguagePicker />
      </header>
      {account && <PlayerSummary account={account} />}
      <DailyChallenge />
      <LevelGrid />
      <OwnSituationCard />
    </main>
  )
}
