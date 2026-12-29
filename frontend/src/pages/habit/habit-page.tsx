import { useState } from "react"
import { RiArrowRightLine, RiCheckLine, RiRefreshLine } from "@remixicon/react"

import { CoinRain } from "@/components/coin-rain"
import { PillButton } from "@/components/pill-button"
import { useContent } from "@/hooks/use-content"
import { useLanguage } from "@/hooks/use-language"
import { audioPlayer } from "@/lib/audio-player"
import { habit, HABIT_DAYS, useHabit } from "@/lib/habit"
import { cn } from "@/lib/utils"

/** One small money action a day for a month. Written in advance and kept on the device. */
export default function HabitPage() {
  const { t } = useLanguage()
  const tasks = useContent<string[]>("habit")
  const progress = useHabit()
  const [picked, setPicked] = useState<number | null>(null)
  const day = picked ?? progress?.today ?? 0
  const isDone = progress?.done.includes(day) ?? false
  const finished = progress?.done.length === HABIT_DAYS

  const tick = () => {
    if (!isDone) {
      audioPlayer.unlock()
      audioPlayer.coins()
    }
    habit.toggle(day)
  }

  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-7 px-5 pt-4 pb-16 lg:pt-10">
      {finished && <CoinRain />}
      <header className="flex animate-rise-in flex-col items-center gap-3 text-center">
        <h1 className="heading text-4xl sm:text-5xl">{t("habitTitle")}</h1>
        <p className="text-lg leading-relaxed text-balance">{t("habitText")}</p>
      </header>

      {!progress ? (
        <PillButton className="mx-auto min-h-14 px-8 text-lg" onClick={habit.start}>
          {t("habitStart")} <RiArrowRightLine />
        </PillButton>
      ) : (
        <>
          <section
            key={day}
            className="flex animate-rise-in flex-col items-start gap-4 rounded-xl bg-primary p-6 text-primary-foreground sm:p-8"
          >
            <p className="text-sm text-[#ffb266]">
              {t("habitDay", { day: day + 1 })}
              {day === progress.today && ` · ${t("habitToday")}`}
            </p>
            <h2 className="heading text-3xl leading-snug">{tasks?.[day] ?? "…"}</h2>
            <PillButton tone="light" disabled={!tasks} onClick={tick}>
              <RiCheckLine /> {t(isDone ? "habitUndo" : "habitDone")}
            </PillButton>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="font-semibold tabular-nums">
              {t("habitCount", { count: progress.done.length })}
            </h2>
            <ol className="grid grid-cols-7 gap-1.5">
              {Array.from({ length: HABIT_DAYS }, (_, index) => {
                const done = progress.done.includes(index)
                return (
                  <li key={index}>
                    <button
                      type="button"
                      disabled={index > progress.today}
                      aria-label={t("habitDay", { day: index + 1 })}
                      aria-pressed={done}
                      onClick={() => setPicked(index)}
                      className={cn(
                        "grid aspect-square w-full place-items-center rounded-lg border text-sm font-medium tabular-nums transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-40",
                        done && "border-gain bg-gain text-white",
                        index === day && "ring-2 ring-saffron ring-offset-1"
                      )}
                    >
                      {done ? <RiCheckLine className="size-4.5" /> : index + 1}
                    </button>
                  </li>
                )
              })}
            </ol>
            <p className="text-sm text-muted-foreground">
              {finished
                ? t("habitFinished")
                : progress.done.includes(progress.today)
                  ? t("habitLater")
                  : t("habitMissed")}
            </p>
            {finished && (
              <PillButton
                tone="light"
                onClick={() => {
                  setPicked(null)
                  habit.start()
                }}
              >
                <RiRefreshLine /> {t("habitAgain")}
              </PillButton>
            )}
          </section>
        </>
      )}
    </main>
  )
}
