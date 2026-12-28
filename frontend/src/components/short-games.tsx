import {
  RiArrowRightLine,
  RiCalendarCheckLine,
  RiHeadphoneLine,
  RiTimerFlashLine,
  RiVolumeMuteLine,
} from "@remixicon/react"
import { Link } from "react-router"

import coralPetals from "@/assets/coral-petals.svg"
import periwinklePetals from "@/assets/periwinkle-petals.svg"
import { CharacterAvatar } from "@/components/characters/character-avatar"
import { useLanguage } from "@/hooks/use-language"
import { cn } from "@/lib/utils"
import { paths } from "@/routes/paths"

/** The homepage has room for portraits. Keep the shortcuts compact above the level grid. */
export function ShortGames({ illustrated = false }: { illustrated?: boolean }) {
  const { t } = useLanguage()
  const arrow = (
    <RiArrowRightLine
      aria-hidden="true"
      className={cn(
        "size-5 shrink-0 transition-transform motion-safe:group-hover:translate-x-1",
        illustrated && "@max-[22rem]:size-4"
      )}
    />
  )
  const cards = [
    {
      to: paths.quick,
      icon: RiTimerFlashLine,
      character: "gym",
      petals: periwinklePetals,
      accent: "hover:border-periwinkle",
      ink: "text-[#717dec]",
      title: t("homeDrill"),
      text: t("homeDrillText"),
    },
    {
      to: paths.habit,
      icon: RiCalendarCheckLine,
      character: "friend",
      petals: coralPetals,
      accent: "hover:border-[#ffb6ac]",
      ink: "text-[#f26254]",
      title: t("homeHabit"),
      text: t("homeHabitText"),
    },
    {
      to: paths.quiet,
      icon: RiVolumeMuteLine,
      character: "broker",
      petals: coralPetals,
      accent: "hover:border-[#ffb6ac]",
      ink: "text-[#f26254]",
      title: t("quietTitle"),
      text: t("quietText"),
    },
    {
      to: paths.catchPrice,
      icon: RiHeadphoneLine,
      character: "auto",
      petals: periwinklePetals,
      accent: "hover:border-periwinkle",
      ink: "text-[#717dec]",
      title: t("earTitle"),
      text: t("earText"),
    },
  ]
  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5">
      {cards.map(({ to, icon: Icon, title, text, character, petals, accent, ink }) => (
        <li key={to} className="@container">
          <Link
            to={to}
            className={cn(
              "group relative flex h-full rounded-xl border bg-card transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              illustrated
                ? [
                    "min-h-40 flex-col items-start justify-between gap-4 overflow-hidden py-5 ps-4 pe-[39%] @min-[24rem]:min-h-48 @min-[24rem]:py-7 @min-[24rem]:ps-8",
                    accent,
                  ]
                : "items-center gap-4 p-4 hover:border-primary/25 sm:p-5"
            )}
          >
            {illustrated && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 end-0 flex w-[40%] items-end justify-center"
              >
                <img
                  src={petals}
                  alt=""
                  className="absolute end-0 top-0 size-[clamp(4.5rem,21cqw,6rem)] origin-top-right transition-transform duration-500 motion-safe:group-hover:scale-105"
                />
                <CharacterAvatar
                  character={character}
                  mood="happy"
                  bare
                  className="aspect-square w-[94%] max-w-32 @min-[24rem]:max-w-38"
                />
              </span>
            )}
            <span
              className={
                illustrated
                  ? ink
                  : "grid size-12 shrink-0 place-items-center rounded-lg bg-saffron/10 text-[#b84a00]"
              }
            >
              <Icon className="size-7" aria-hidden="true" />
            </span>
            <span className={illustrated ? "max-w-full" : "min-w-0 flex-1"}>
              <span
                className={cn(
                  "flex items-center text-lg leading-snug font-semibold",
                  illustrated && "gap-1 @max-[22rem]:text-base @min-[22rem]:gap-2"
                )}
              >
                <span className="min-w-0">{title}</span>
                {illustrated && arrow}
              </span>
              <span
                className={cn(
                  "block leading-snug text-muted-foreground",
                  illustrated && "mt-1.5 text-sm text-balance @min-[24rem]:text-base"
                )}
              >
                {text}
              </span>
            </span>
            {!illustrated && arrow}
          </Link>
        </li>
      ))}
    </ul>
  )
}
