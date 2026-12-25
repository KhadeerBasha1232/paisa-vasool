import { useState } from "react"

import { LanguagePicker } from "@/components/language-picker"
import { LevelGrid } from "@/components/level-grid"
import { OwnSituationCard } from "@/components/own-situation-card"
import { PlayerSummary } from "@/components/player-summary"
import { ShortGames } from "@/components/short-games"
import { StoryCard } from "@/components/story-card"
import { TogetherCards } from "@/components/together-cards"
import { useAuth } from "@/hooks/use-auth"
import { useLanguage, type TextKey } from "@/hooks/use-language"
import { cn } from "@/lib/utils"
import type { LevelCard } from "@/types/game"

/** Levels where the player is owed money. Every other negotiation is about a price or a salary. */
const MONEY_BACK = ["landlord", "friend", "gym", "care"]

const filters: { name: TextKey; only: (level: LevelCard) => boolean }[] = [
  { name: "filterAll", only: () => true },
  {
    name: "filterBargain",
    only: ({ id, kind }) => kind === "negotiation" && !MONEY_BACK.includes(id),
  },
  { name: "filterBack", only: ({ id }) => MONEY_BACK.includes(id) },
  { name: "filterScams", only: ({ kind }) => kind === "scam" },
]

/** Everything to play: the story, the short games and every character. */
export default function LevelsPage() {
  const { t } = useLanguage()
  const { account } = useAuth()
  const [filter, setFilter] = useState(filters[0])

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 pt-4 pb-16 lg:px-8 lg:pt-10">
      <header className="flex animate-rise-in flex-col items-center gap-6 text-center">
        <h1 className="heading text-4xl sm:text-5xl">{t("practiseTitle")}</h1>
        <LanguagePicker />
      </header>
      {account && <PlayerSummary account={account} />}
      <StoryCard />
      <ShortGames />
      <section className="flex flex-col gap-5">
        <div className="-mx-5 flex [scrollbar-width:none] gap-2 overflow-x-auto px-5 py-1 lg:mx-0 lg:px-0">
          {filters.map((item) => (
            <button
              key={item.name}
              type="button"
              aria-pressed={item.name === filter.name}
              onClick={() => setFilter(item)}
              className={cn(
                "shrink-0 rounded-full border bg-card px-4 py-2 font-medium whitespace-nowrap transition-colors outline-none hover:border-primary/40 focus-visible:ring-3 focus-visible:ring-ring/50",
                item.name === filter.name && "border-primary bg-primary text-primary-foreground"
              )}
            >
              {t(item.name)}
            </button>
          ))}
        </div>
        <LevelGrid only={filter.only} />
      </section>
      <TogetherCards />
      <OwnSituationCard />
    </main>
  )
}
