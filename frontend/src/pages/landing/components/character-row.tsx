import { useRef } from "react"
import { RiArrowLeftLine, RiArrowRightLine } from "@remixicon/react"

import { useChallenge } from "@/hooks/use-challenge"
import { useLanguage } from "@/hooks/use-language"
import { useLevels } from "@/hooks/use-levels"
import { PortraitCard } from "@/pages/landing/components/portrait-card"

const SHOWN = 8

const arrow =
  "grid size-11 place-items-center rounded-full border bg-card transition outline-none hover:border-primary/40 focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-95"

/** Big portraits to swipe through, starting with today's challenge. */
export function CharacterRow() {
  const { t } = useLanguage()
  const levels = useLevels()
  const today = useChallenge()?.level
  const row = useRef<HTMLUListElement>(null)

  if (levels === "failed") {
    return <p className="text-center text-muted-foreground">{t("loadFailed")}</p>
  }
  const people = levels
    ?.filter((level) => level.kind !== "own")
    .sort((a, b) => Number(b.id === today) - Number(a.id === today))
    .slice(0, SHOWN)
  const move = (direction: 1 | -1) => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    row.current?.scrollBy({
      left: direction * row.current.clientWidth * 0.7,
      behavior: still ? "auto" : "smooth",
    })
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Reaches the screen edges on phones, so it is clear that there is more to the side */}
      <ul
        ref={row}
        className="-mx-5 flex snap-x snap-mandatory scroll-px-5 [scrollbar-width:none] gap-3 overflow-x-auto px-5 py-1 sm:gap-5 lg:mx-0 lg:scroll-px-1 lg:px-1 [&::-webkit-scrollbar]:hidden"
      >
        {people
          ? people.map((level) => (
              <li key={level.id} className="shrink-0 snap-start">
                <PortraitCard level={level} isToday={level.id === today} />
              </li>
            ))
          : Array.from({ length: 4 }, (_, index) => (
              <li
                key={index}
                className="h-[26rem] w-64 shrink-0 animate-pulse rounded-xl border bg-secondary/60 sm:h-[29rem] sm:w-72"
              />
            ))}
      </ul>
      <div className="hidden justify-end gap-2 sm:flex">
        <button type="button" className={arrow} aria-label={t("back")} onClick={() => move(-1)}>
          <RiArrowLeftLine className="size-5" />
        </button>
        <button type="button" className={arrow} aria-label={t("quickNext")} onClick={() => move(1)}>
          <RiArrowRightLine className="size-5" />
        </button>
      </div>
    </div>
  )
}
