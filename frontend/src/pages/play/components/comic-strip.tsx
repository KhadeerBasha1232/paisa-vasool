import { useEffect, useRef, useState } from "react"
import { RiDownloadLine } from "@remixicon/react"

import { portraitUrl } from "@/components/characters/looks"
import { useLanguage } from "@/hooks/use-language"
import { comicPicture } from "@/lib/comic-picture"
import { formatRupees } from "@/lib/format-rupees"
import { pillClass } from "@/lib/pill-class"
import type { Message } from "@/pages/play/hooks/use-game"
import type { GameResult } from "@/types/game"

export interface ComicStripProps {
  level: string
  result: GameResult
  messages: Message[]
}

/** The call's best moment as a three-panel comic that can be saved. */
export function ComicStrip({ level, result, messages }: ComicStripProps) {
  const { t } = useLanguage()
  const heading = useRef<HTMLHeadingElement>(null)
  const [picture, setPicture] = useState("")

  const best = result.used
    .filter((move) => move.quote)
    .sort((a, b) => Math.abs(b.effect) - Math.abs(a.effect))
    .at(0)
  const theirs = messages.flatMap((message) =>
    message.from === "twist" || message.from === "player" ? [] : [message]
  )
  const first = theirs.at(0)?.text
  const last = theirs.at(-1)
  const isDeal = result.outcome === "deal"

  useEffect(() => {
    if (!best || !first || !last || !heading.current) return
    let url = ""
    let left = false
    comicPicture(
      {
        title: t("comicTitle"),
        you: t("you"),
        panels: [
          {
            text: first,
            portrait: portraitUrl(level, "annoyed", 1),
            colors: ["#ffe9d2", "#ffbe85"],
            burst: formatRupees(result.opening),
            burstColor: "#c62f2f",
          },
          {
            text: best.quote,
            portrait: null,
            colors: ["#c9d1ff", "#8f9dff"],
            burst: `${best.effect > 0 ? "+" : "−"}${formatRupees(Math.abs(best.effect))}`,
            burstColor: "#ff7a14",
          },
          {
            text: last.text,
            portrait: portraitUrl(
              last.from === "partner" ? "partner" : level,
              isDeal ? "happy" : "hurt",
              isDeal ? 2 : 1
            ),
            colors: ["#e3f6ea", "#9fdcb9"],
            burst: formatRupees(result.final),
            burstColor: "#12794a",
          },
        ],
      },
      {
        heading: getComputedStyle(heading.current).fontFamily,
        body: getComputedStyle(document.body).fontFamily,
      }
    )
      .then((file) => {
        if (left) return
        url = URL.createObjectURL(file)
        setPicture(url)
      })
      // The comic is an extra, so the page is fine without it
      .catch(() => {})
    return () => {
      left = true
      URL.revokeObjectURL(url)
    }
  }, [best, first, isDeal, last, level, result, t])

  if (!best || !first || !last) return null
  return (
    <section className="flex animate-rise-in flex-col gap-3">
      <h2 ref={heading} className="heading text-2xl">
        {t("comicTitle")}
      </h2>
      {picture ? (
        <>
          <img
            src={picture}
            alt={`${first} ${best.quote} ${last.text}`}
            className="w-full rounded-lg border"
          />
          <a href={picture} download="paisa-vasool-comic.png" className={pillClass("light")}>
            <RiDownloadLine /> {t("comicSave")}
          </a>
        </>
      ) : (
        <div className="aspect-[1080/1768] animate-pulse rounded-lg bg-secondary" />
      )}
    </section>
  )
}
