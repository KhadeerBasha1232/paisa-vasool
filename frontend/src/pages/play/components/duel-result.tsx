import { RiGroupLine, RiSmartphoneLine } from "@remixicon/react"

import { PillButton } from "@/components/pill-button"
import { useLanguage } from "@/hooks/use-language"
import { cn } from "@/lib/utils"
import type { Duel } from "@/pages/play/hooks/use-game"

export interface DuelResultProps {
  duel: Duel
  onNext: () => void
}

/** After the first call, hands the phone over. After the second, names the winner. */
export function DuelResult({ duel: { names, results }, onNext }: DuelResultProps) {
  const { t } = useLanguage()
  const [first, second] = results
  if (!first) return null

  // Fewer turns break a tie, as in the daily challenge
  const lead = second && (first.percent - second.percent || second.turns - first.turns)
  const winner = lead === undefined || lead === 0 ? null : lead > 0 ? 0 : 1
  return (
    <section className="flex animate-pop flex-col gap-4 rounded-xl border border-periwinkle bg-accent p-5 text-center">
      {second && (
        <h2 className="heading text-3xl">
          {winner === null ? t("duelTie") : t("duelWin", { name: names[winner] })}
        </h2>
      )}
      <ul className="grid grid-cols-2 gap-3">
        {names.map((name, index) => (
          <li
            key={index}
            className={cn(
              "min-w-0 rounded-lg border bg-card p-3",
              winner === index && "border-gain ring-1 ring-gain"
            )}
          >
            <p className="truncate font-medium">{name}</p>
            <p className="heading text-3xl tabular-nums">
              {results[index] ? `${results[index].percent}%` : "?"}
            </p>
          </li>
        ))}
      </ul>
      <PillButton onClick={onNext}>
        {second ? <RiGroupLine /> : <RiSmartphoneLine />}
        {second ? t("playAgain") : t("duelPass", { name: names[1] })}
      </PillButton>
    </section>
  )
}
