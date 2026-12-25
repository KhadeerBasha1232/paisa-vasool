import { RiCheckboxCircleFill, RiSparkling2Fill } from "@remixicon/react"

import { useLanguage } from "@/hooks/use-language"
import { formatRupees } from "@/lib/format-rupees"
import type { RoomPlayer } from "@/types/room"

/** Everyone's money, moving as they talk. The leader is on top. */
export function LiveBoard({ players }: { players: RoomPlayer[] }) {
  const { t } = useLanguage()
  return (
    <ol className="flex w-full flex-col gap-3" aria-live="polite">
      {players.map((player) => (
        <li key={player.name} className="rounded-xl border bg-card p-4">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="min-w-0 flex-1 truncate text-xl font-semibold">{player.name}</span>
            {player.done ? (
              <span className="flex items-center gap-1 text-sm text-muted-foreground">
                <RiCheckboxCircleFill className="size-4.5 text-gain" /> {t("partyDone")}
              </span>
            ) : (
              player.good_move && (
                <span className="flex animate-pop items-center gap-1 text-sm font-semibold text-gain">
                  <RiSparkling2Fill className="size-4.5" /> {t("partyGood")}
                </span>
              )
            )}
            <span className="heading text-3xl tabular-nums">{formatRupees(player.gained)}</span>
          </div>
          <div className="mt-2.5 h-3 overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full rounded-full bg-linear-to-r from-saffron to-[#ffb266] transition-[width] duration-700"
              style={{ width: `${player.percent}%` }}
            />
          </div>
        </li>
      ))}
    </ol>
  )
}
