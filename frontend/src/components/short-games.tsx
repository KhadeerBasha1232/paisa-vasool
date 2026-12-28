import {
  RiArrowRightLine,
  RiCalendarCheckLine,
  RiHeadphoneLine,
  RiTimerFlashLine,
  RiVolumeMuteLine,
} from "@remixicon/react"
import { Link } from "react-router"

import { useLanguage } from "@/hooks/use-language"
import { paths } from "@/routes/paths"

/** Shortcuts to the games that take a minute or two. */
export function ShortGames() {
  const { t } = useLanguage()
  const cards = [
    { to: paths.quick, icon: RiTimerFlashLine, title: t("homeDrill"), text: t("homeDrillText") },
    { to: paths.habit, icon: RiCalendarCheckLine, title: t("homeHabit"), text: t("homeHabitText") },
    { to: paths.quiet, icon: RiVolumeMuteLine, title: t("quietTitle"), text: t("quietText") },
    { to: paths.catchPrice, icon: RiHeadphoneLine, title: t("earTitle"), text: t("earText") },
  ]
  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5">
      {cards.map(({ to, icon: Icon, title, text }) => (
        <li key={to}>
          <Link
            to={to}
            className="group flex h-full items-center gap-4 rounded-xl border bg-card p-4 transition-colors outline-none hover:border-primary/25 focus-visible:ring-3 focus-visible:ring-ring/50 sm:p-5"
          >
            <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-saffron/10 text-[#b84a00]">
              <Icon className="size-7" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-lg leading-snug font-semibold">{title}</span>
              <span className="block leading-snug text-muted-foreground">{text}</span>
            </span>
            <RiArrowRightLine
              aria-hidden="true"
              className="size-5 shrink-0 transition-transform motion-safe:group-hover:translate-x-1"
            />
          </Link>
        </li>
      ))}
    </ul>
  )
}
