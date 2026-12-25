import { RiLockLine } from "@remixicon/react"

import { useLanguage } from "@/hooks/use-language"
import { badges } from "@/lib/badges"
import { cn } from "@/lib/utils"
import type { BadgeId } from "@/types/account"

export interface BadgeShelfProps {
  earned: BadgeId[]
  /** Shows only the earned ones, for a result that just won some */
  onlyEarned?: boolean
}

export function BadgeShelf({ earned, onlyEarned = false }: BadgeShelfProps) {
  const { t } = useLanguage()
  const shown = onlyEarned ? badges.filter(({ id }) => earned.includes(id)) : badges
  return (
    <ul className={cn("grid gap-3", onlyEarned ? "grid-cols-1" : "sm:grid-cols-2 lg:grid-cols-3")}>
      {shown.map(({ id, icon: Icon, name, how }) => {
        const won = earned.includes(id)
        return (
          <li
            key={id}
            className={cn(
              "flex items-center gap-3 rounded-lg border bg-card p-4 text-start",
              won ? "animate-pop border-[#e8b84a]" : "border-dashed"
            )}
          >
            <span
              className={cn(
                "grid size-12 shrink-0 place-items-center rounded-full",
                won
                  ? "bg-linear-to-br from-[#ffe08a] to-[#e59a0c] text-[#5e3c00]"
                  : "bg-secondary text-muted-foreground"
              )}
            >
              {won ? <Icon className="size-6" /> : <RiLockLine className="size-5" />}
            </span>
            <span className={cn("min-w-0", !won && "text-muted-foreground")}>
              <span className="block font-semibold">{t(name)}</span>
              <span className="block text-sm leading-snug">{t(how)}</span>
            </span>
          </li>
        )
      })}
    </ul>
  )
}
