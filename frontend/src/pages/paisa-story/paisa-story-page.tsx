import { useRef, useState } from "react"
import { RiArrowRightLine, RiDownloadLine, RiShareLine } from "@remixicon/react"
import { toast } from "sonner"

import { PillButton } from "@/components/pill-button"
import { PillLink } from "@/components/pill-link"
import { useLanguage } from "@/hooks/use-language"
import { useLevels } from "@/hooks/use-levels"
import { useProgress } from "@/hooks/use-progress"
import { useCallHistory } from "@/lib/call-history"
import { downloadFile } from "@/lib/share"
import { useSkillMap } from "@/lib/skills"
import { cn } from "@/lib/utils"
import { cardPicture } from "@/pages/paisa-story/lib/card-picture"
import { storyCards } from "@/pages/paisa-story/lib/story-cards"
import { paths } from "@/routes/paths"

/** The year in six cards to swipe, save and share. Made on the device. */
export default function PaisaStoryPage() {
  const { t } = useLanguage()
  const calls = useCallHistory()
  const progress = useProgress()
  const levels = useLevels()
  const { strongest } = useSkillMap()
  const heading = useRef<HTMLHeadingElement>(null)
  const row = useRef<HTMLOListElement>(null)
  const [place, setPlace] = useState(0)
  const nameOf = (id: string) =>
    (Array.isArray(levels) && levels.find((level) => level.id === id)?.name) || id
  const cards = storyCards({ calls, progress, strongest: strongest.skill, nameOf }, t)

  const picture = () => {
    if (!heading.current) throw new Error("The page isn't ready")
    return cardPicture(cards[place], heading.current)
  }
  const save = async () => {
    try {
      const file = await picture()
      downloadFile(file, file.name)
    } catch {
      toast.error(t("loadFailed"))
    }
  }
  const share = async () => {
    try {
      const files = [await picture()]
      if (navigator.canShare?.({ files })) await navigator.share({ files })
      else downloadFile(files[0], files[0].name)
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        toast.error(t("loadFailed"))
      }
    }
  }
  const goTo = (index: number) => {
    row.current?.children[index]?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    })
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col items-center gap-6 px-5 pt-4 pb-16 lg:pt-10">
      <header className="flex animate-rise-in flex-col items-center gap-3 text-center">
        <h1 ref={heading} className="heading text-4xl sm:text-5xl">
          {t("wrapTitle")}
        </h1>
        <p className="text-lg leading-relaxed text-balance">
          {t(calls.length ? "wrapText" : "wrapEmpty")}
        </p>
      </header>

      {calls.length === 0 ? (
        <PillLink to={paths.levels} className="min-h-14 px-8 text-lg">
          {t("playFree")} <RiArrowRightLine />
        </PillLink>
      ) : (
        <>
          <ol
            ref={row}
            tabIndex={0}
            onScroll={(event) => {
              const list = event.currentTarget
              const width = list.scrollWidth / cards.length
              setPlace(Math.min(cards.length - 1, Math.round(list.scrollLeft / width)))
            }}
            className="-mx-5 flex max-w-[100vw] snap-x snap-mandatory [scrollbar-width:none] gap-4 self-stretch overflow-x-auto px-[max(1.25rem,calc(50%-9rem))] py-2"
          >
            {cards.map((card, index) => (
              <li
                key={card.id}
                aria-label={t("wrapSwipe", { count: index + 1 })}
                className="relative flex aspect-9/16 w-72 shrink-0 snap-center flex-col items-center overflow-hidden rounded-xl border px-6 pt-9 text-center text-primary"
                style={{
                  background: `linear-gradient(${card.colors[0]}, ${card.colors[1]} 75%, #fff)`,
                }}
              >
                <p className="font-medium">{card.label}</p>
                <p
                  className={cn(
                    "mt-2 heading leading-tight break-words",
                    card.big.length > 90 ? "text-lg" : card.big.length > 30 ? "text-xl" : "text-4xl"
                  )}
                >
                  {card.big}
                </p>
                <p className="mt-2 text-sm leading-relaxed">{card.small}</p>
                {card.portrait && (
                  <img
                    src={card.portrait}
                    alt=""
                    className="absolute bottom-6 size-56 object-contain"
                  />
                )}
                <p className="absolute inset-x-0 bottom-0 heading bg-primary py-1.5 text-primary-foreground">
                  Paisa Vasool
                </p>
              </li>
            ))}
          </ol>
          <div className="flex gap-1">
            {cards.map((card, index) => (
              <button
                key={card.id}
                type="button"
                aria-label={t("wrapSwipe", { count: index + 1 })}
                aria-current={index === place}
                onClick={() => goTo(index)}
                className="grid size-8 place-items-center rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <span
                  className={cn(
                    "size-2.5 rounded-full bg-primary/20",
                    index === place && "bg-saffron"
                  )}
                />
              </button>
            ))}
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <PillButton onClick={() => void share()}>
              <RiShareLine /> {t("wrapShare")}
            </PillButton>
            <PillButton tone="light" onClick={() => void save()}>
              <RiDownloadLine /> {t("wrapSave")}
            </PillButton>
          </div>
          <p className="text-center text-sm text-muted-foreground">{t("wrapPrivate")}</p>
        </>
      )}
    </main>
  )
}
