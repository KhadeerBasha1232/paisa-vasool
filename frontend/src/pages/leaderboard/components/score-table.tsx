import type { CSSProperties } from "react"
import { RiVipCrownFill } from "@remixicon/react"

import { useLanguage } from "@/hooks/use-language"
import { cn } from "@/lib/utils"

export interface Score {
  username: string
  /** The main number, already written out */
  value: string
  detail?: string
}

export interface ScoreTableProps {
  scores: Score[]
  /** The logged-in player, whose row stands out */
  me?: string
}

// Second, first and third, as they stand on a podium
const PODIUM = [
  { place: 1, step: "h-20 bg-linear-to-b from-[#dfe3ee] to-[#f3f4f9]", crown: "text-[#8d94a8]" },
  { place: 0, step: "h-28 bg-linear-to-b from-[#ffd166] to-[#fff1cc]", crown: "text-[#c98a12]" },
  { place: 2, step: "h-14 bg-linear-to-b from-[#f3b98a] to-[#fdeadb]", crown: "text-[#a8602a]" },
]

/** The first three on a podium and everyone else in a list. */
export function ScoreTable({ scores, me }: ScoreTableProps) {
  const { t } = useLanguage()
  return (
    <div className="flex flex-col gap-6">
      <ol className="grid grid-cols-3 items-end gap-2 sm:gap-4">
        {PODIUM.map(({ place, step, crown }) => {
          const score = scores.at(place)
          return (
            <li
              key={place}
              className="flex min-w-0 animate-rise-in flex-col items-center gap-1 text-center"
              style={{ "--delay": `${place * 120}ms` } as CSSProperties}
            >
              {score && (
                <>
                  <RiVipCrownFill
                    className={cn("size-6", crown, place === 0 && "size-8 animate-float")}
                  />
                  <span className="w-full truncate font-semibold">
                    {score.username}
                    {score.username === me && ` (${t("you")})`}
                  </span>
                  <span className="text-sm text-muted-foreground tabular-nums">{score.value}</span>
                  {score.detail && (
                    <span className="text-xs text-muted-foreground">{score.detail}</span>
                  )}
                </>
              )}
              <span
                className={cn(
                  "mt-1 grid w-full place-items-center rounded-t-lg heading text-3xl",
                  step
                )}
              >
                {place + 1}
              </span>
            </li>
          )
        })}
      </ol>
      {scores.length > 3 && (
        <ol className="flex flex-col divide-y rounded-xl border bg-card" start={4}>
          {scores.slice(3).map((score, index) => (
            <li
              key={score.username}
              className={cn(
                "flex items-center gap-4 px-4 py-3 transition-colors hover:bg-secondary/60 sm:px-6",
                score.username === me && "bg-accent font-semibold hover:bg-accent"
              )}
            >
              <span className="w-6 shrink-0 text-muted-foreground tabular-nums">{index + 4}</span>
              <span className="flex min-w-0 flex-1 flex-col sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <span className="truncate">
                  {score.username}
                  {score.username === me && ` (${t("you")})`}
                </span>
                {score.detail && (
                  <span className="text-sm font-normal text-muted-foreground">{score.detail}</span>
                )}
              </span>
              <span className="font-semibold tabular-nums">{score.value}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
