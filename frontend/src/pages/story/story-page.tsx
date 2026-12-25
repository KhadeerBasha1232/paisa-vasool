import { useEffect, useState } from "react"
import { RiArrowRightLine } from "@remixicon/react"

import { CharacterAvatar } from "@/components/characters/character-avatar"
import { backgrounds } from "@/components/characters/looks"
import { UnknownAvatar } from "@/components/characters/unknown-avatar"
import { PillButton } from "@/components/pill-button"
import { useContent } from "@/hooks/use-content"
import { useLanguage } from "@/hooks/use-language"
import { savedPages } from "@/lib/saved-pages"
import { story, useStory } from "@/lib/story"
import { months, START } from "@/lib/story-rules"
import { MonthActions } from "@/pages/story/components/month-actions"
import { MonthList } from "@/pages/story/components/month-list"
import { StoryEnding } from "@/pages/story/components/story-ending"
import { WalletBar } from "@/pages/story/components/wallet-bar"
import { YearLine } from "@/pages/story/components/year-line"
import type { Briefing } from "@/types/game"
import type { StoryText } from "@/types/story"

/** One year in a new city. The result of every call stays in the wallet. */
export default function StoryPage() {
  const { t, language } = useLanguage()
  const text = useContent<StoryText>("story")
  const { log, current, asking, wallets } = useStory()
  const [briefings, setBriefings] = useState<Record<string, Briefing | undefined>>({})

  useEffect(() => {
    let left = false
    void savedPages(language).then((pages) => pages && !left && setBriefings(pages.briefings))
    return () => {
      left = true
    }
  }, [language])

  const wallet = wallets.at(-1) ?? START
  // A month isn't over until its small question is answered
  const place = asking ? current - 1 : current
  const month = months[place]
  const extra = asking ? text?.extras[place] : undefined
  const level = month && month.kind !== "choice" ? month.level : null

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-5 pt-4 pb-16 lg:px-8 lg:pt-10">
      <header className="flex animate-rise-in flex-col items-center gap-3 text-center">
        <h1 className="heading text-4xl sm:text-5xl">{t("storyTitle")}</h1>
        {!log && (
          <p className="max-w-xl text-lg leading-relaxed text-balance">{t("storyIntro")}</p>
        )}
      </header>

      {!log && (
        <section
          className="group flex flex-col items-center overflow-hidden rounded-xl border pt-7 text-center"
          style={{ background: backgrounds.broker }}
        >
          <PillButton className="h-14 px-8 text-lg" onClick={story.start}>
            {t("storyStart")} <RiArrowRightLine />
          </PillButton>
          <p className="mt-3 max-w-md px-5 text-sm leading-relaxed">{t("storyFree")}</p>
          <span className="mt-2 flex -space-x-14">
            {["auto", "broker", "hr"].map((character) => (
              <CharacterAvatar
                key={character}
                character={character}
                mood="warm"
                bare
                alive
                className="size-36 sm:size-52"
              />
            ))}
          </span>
        </section>
      )}

      {log && !text && <div className="h-80 animate-pulse rounded-xl border bg-secondary/60" />}

      {log && text && (
        <>
          <YearLine done={current} label={t("storyMonth", { count: Math.min(12, place + 1) })} />
          <WalletBar amount={wallet} />
          {month ? (
            <section
              key={`${place}-${asking}`}
              className="group animate-rise-in overflow-hidden rounded-xl border bg-card"
            >
              <div
                className="flex h-44 items-end justify-center overflow-hidden sm:h-56"
                style={{
                  background: month.kind === "scam" ? "#171927" : backgrounds[level ?? "own"],
                }}
              >
                {month.kind === "scam" && !asking ? (
                  <UnknownAvatar className="size-44 p-4" />
                ) : (
                  <CharacterAvatar
                    character={level ?? "own"}
                    mood={asking ? "happy" : "warm"}
                    bare
                    alive
                    className="size-44 sm:size-56"
                  />
                )}
              </div>
              <div className="flex flex-col gap-5 p-5 sm:p-7">
                <div>
                  <p className="text-sm text-muted-foreground">
                    {t("storyMonth", { count: place + 1 })}
                  </p>
                  <h2 className="heading text-3xl">{text.months[place].name}</h2>
                  <p className="mt-2 text-lg leading-relaxed">
                    {extra ? extra.text : text.months[place].scene}
                  </p>
                </div>
                {extra ? (
                  <div className="flex flex-col gap-3">
                    {extra.choices.map((choice, index) => (
                      <PillButton
                        key={choice}
                        tone="light"
                        className="h-auto min-h-13 py-2.5 whitespace-normal"
                        onClick={() => story.setExtra(month.extra![index])}
                      >
                        {choice}
                      </PillButton>
                    ))}
                  </div>
                ) : (
                  <MonthActions
                    month={month}
                    text={text.months[place]}
                    briefing={(level && briefings[level]) || null}
                  />
                )}
              </div>
            </section>
          ) : (
            <StoryEnding wallet={wallet} text={text} />
          )}
          <MonthList log={log} text={text} />
        </>
      )}
    </main>
  )
}
