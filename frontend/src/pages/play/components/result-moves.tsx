import { RiCheckLine, RiLightbulbLine } from "@remixicon/react"

import { useLanguage } from "@/hooks/use-language"
import { formatRupees } from "@/lib/format-rupees"
import { cn } from "@/lib/utils"
import type { GameResult } from "@/types/game"

export interface ResultMovesProps {
  result: GameResult
}

/** Some levels are won by bringing a price down, so the sign matters. */
function change(effect: number) {
  return `${effect > 0 ? "+" : "−"}${formatRupees(Math.abs(effect))}`
}

/** What worked, in the player's own words, and what they could have said. */
export function ResultMoves({ result }: ResultMovesProps) {
  const { t } = useLanguage()
  const groups = [
    {
      title: t("whatWorked"),
      moves: result.used.map(({ id, label, effect, quote }) => ({
        id,
        label,
        effect,
        note: quote && `“${quote}”`,
      })),
      worked: true,
    },
    {
      title: t("whatMissed"),
      moves: result.missed.map(({ better, ...move }) => ({ ...move, note: `“${better}”` })),
      worked: false,
    },
  ]
  return groups.map(
    ({ title, moves, worked }) =>
      moves.length > 0 && (
        <section key={title} className="flex animate-rise-in flex-col gap-3">
          <h2 className="text-lg font-semibold">{title}</h2>
          {moves.map((move) => {
            const Icon = worked ? RiCheckLine : RiLightbulbLine
            return (
              <article
                key={move.id}
                className="group rounded-lg border bg-card p-4 transition-colors hover:border-primary/25"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      "grid size-8 shrink-0 place-items-center rounded-lg transition-transform group-hover:scale-110",
                      worked ? "bg-gain/10 text-gain" : "bg-saffron/10 text-saffron"
                    )}
                  >
                    <Icon className="size-5" />
                  </span>
                  <h3 className="min-w-0 flex-1 font-medium">{move.label}</h3>
                  <span
                    className={cn(
                      "font-semibold whitespace-nowrap tabular-nums",
                      worked ? "text-gain" : "text-muted-foreground"
                    )}
                  >
                    {change(move.effect)}
                  </span>
                </div>
                {move.note && (
                  <p className="mt-2 ps-11 leading-relaxed text-muted-foreground">{move.note}</p>
                )}
              </article>
            )
          })}
        </section>
      )
  )
}
