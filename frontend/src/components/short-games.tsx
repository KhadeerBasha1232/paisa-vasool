import { RiArrowRightLine, RiCalendarCheckLine, RiTimerFlashLine } from "@remixicon/react"
import { Link } from "react-router"

import { useLanguage } from "@/hooks/use-language"
import { paths } from "@/routes/paths"

/** The two things that take a minute: the gym and the 31-day challenge. */
export function ShortGames() {
  const { t } = useLanguage()
  const cards = [
    {
      to: paths.quick,
      icon: RiTimerFlashLine,
      title: t("homeDrill"),
      text: t("homeDrillText"),
    },
    {
      to: paths.habit,
      icon: RiCalendarCheckLine,
      title: t("homeHabit"),
      text: t("homeHabitText"),
    },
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
              <Icon className="size-7" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-lg leading-snug font-semibold">{title}</span>
              <span className="block leading-snug text-muted-foreground">{text}</span>
            </span>
            <RiArrowRightLine className="size-5 shrink-0 transition-transform group-hover:translate-x-1" />
          </Link>
        </li>
      ))}
    </ul>
  )
}
