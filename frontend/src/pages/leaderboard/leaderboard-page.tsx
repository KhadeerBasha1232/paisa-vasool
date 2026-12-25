import { useState } from "react"

import { DailyChallenge } from "@/components/daily-challenge"
import { Ornament } from "@/components/ornament"
import { PillLink } from "@/components/pill-link"
import { PlayerSummary } from "@/components/player-summary"
import { useAuth } from "@/hooks/use-auth"
import { TogetherCards } from "@/components/together-cards"
import { useLanguage } from "@/hooks/use-language"
import { cn } from "@/lib/utils"
import { ScoreTable, type Score } from "@/pages/leaderboard/components/score-table"
import { useLeaderboard } from "@/pages/leaderboard/hooks/use-leaderboard"
import { paths } from "@/routes/paths"

export default function LeaderboardPage() {
  const { t } = useLanguage()
  const { account, loading } = useAuth()
  const tables = useLeaderboard()
  const [tab, setTab] = useState<"today" | "all">("today")

  let scores: Score[] = []
  if (tables && tables !== "failed") {
    scores =
      tab === "today"
        ? tables.today.map(({ username, percent, turns }) => ({
            username,
            value: `${percent}%`,
            detail: t("inTurns", { count: turns }),
          }))
        : tables.all_time.map(({ username, points }) => ({
            username,
            value: t("points", { count: points }),
          }))
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-5 pt-4 pb-16 lg:pt-10">
      <header className="flex animate-rise-in flex-col items-center gap-3 text-center">
        <Ornament className="text-white" />
        <h1 className="heading text-4xl sm:text-5xl">{t("boardTitle")}</h1>
        {tables && tables !== "failed" && tables.my_rank && (
          <p className="text-lg font-medium">{t("yourRank", { rank: tables.my_rank })}</p>
        )}
      </header>

      {account && <PlayerSummary account={account} />}

      <div className="flex flex-col gap-6">
        <div
          role="tablist"
          className="mx-auto grid w-full max-w-sm grid-cols-2 rounded-full border bg-card p-1"
        >
          {(["today", "all"] as const).map((name) => (
            <button
              key={name}
              type="button"
              role="tab"
              aria-selected={tab === name}
              onClick={() => setTab(name)}
              className={cn(
                "h-10 rounded-full font-medium transition outline-none focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-95",
                tab === name ? "bg-primary text-primary-foreground" : "hover:bg-secondary"
              )}
            >
              {t(name === "today" ? "boardToday" : "boardAll")}
            </button>
          ))}
        </div>
        <p className="text-center text-sm text-muted-foreground">
          {t(tab === "today" ? "howToday" : "howPoints")}
        </p>

        {tables === null && <div className="h-64 animate-pulse rounded-xl bg-secondary" />}
        {tables === "failed" && <p className="py-12 text-center">{t("loadFailed")}</p>}
        {tables && tables !== "failed" && (
          <div key={tab} role="tabpanel">
            {scores.length > 0 ? (
              <ScoreTable scores={scores} me={account?.username} />
            ) : (
              <p className="rounded-xl border border-dashed border-input py-14 text-center text-lg">
                {t("boardEmpty")}
              </p>
            )}
          </div>
        )}
      </div>

      {!account && !loading && (
        <div className="flex flex-col items-center gap-4 text-center">
          <p className="font-medium">{t("boardJoin")}</p>
          <PillLink to={paths.signup}>{t("signup")}</PillLink>
        </div>
      )}
      <DailyChallenge />
      <TogetherCards />
    </main>
  )
}
