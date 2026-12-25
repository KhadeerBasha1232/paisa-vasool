import { RiFireFill } from "@remixicon/react"

import { useCountUp } from "@/hooks/use-count-up"
import { useLanguage } from "@/hooks/use-language"
import { formatRupees } from "@/lib/format-rupees"
import { playerRank } from "@/lib/player-rank"
import type { Account } from "@/types/account"

export interface PlayerSummaryProps {
  account: Account
}

/** The player's title, points, savings and streak. */
export function PlayerSummary({ account }: PlayerSummaryProps) {
  const { t } = useLanguage()
  const rank = playerRank(account.points)
  const points = useCountUp(account.points, 0)

  return (
    <section className="grid w-full animate-rise-in grid-cols-2 gap-x-6 gap-y-5 rounded-xl border bg-card p-5 text-start sm:grid-cols-[1.6fr_1fr_1fr] sm:p-6">
      <div className="col-span-2 sm:col-span-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
          <p className="heading text-2xl">{t(rank.name)}</p>
          {account.streak > 1 && (
            <p className="flex items-center gap-1 text-sm font-semibold text-[#b84a00]">
              <RiFireFill className="size-4" /> {t("streak", { count: account.streak })}
            </p>
          )}
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-secondary">
          <div
            className="h-full rounded-full bg-linear-to-r from-saffron to-periwinkle transition-[width] duration-1000"
            style={{ width: `${Math.max(3, rank.progress * 100)}%` }}
          />
        </div>
        <p className="mt-2 text-sm text-muted-foreground tabular-nums">
          {t("points", { count: points })}
        </p>
      </div>
      <div>
        <p className="text-sm text-muted-foreground">{t("totalSaved")}</p>
        <p className="mt-1 heading text-2xl tabular-nums sm:text-3xl">
          {formatRupees(account.total_saved)}
        </p>
      </div>
      <div>
        <p className="text-sm text-muted-foreground">{t("gamesPlayed")}</p>
        <p className="mt-1 heading text-2xl tabular-nums sm:text-3xl">{account.games_played}</p>
      </div>
    </section>
  )
}
