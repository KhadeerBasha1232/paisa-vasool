import { useEffect, useRef } from "react"

import { useLanguage } from "@/hooks/use-language"
import { cn } from "@/lib/utils"
import type { LiveLine } from "@/types/live-call"

/** Captions for both sides. They exist only on this page and go when it closes. */
export function LiveLines({ lines }: { lines: LiveLine[] }) {
  const { t } = useLanguage()
  const list = useRef<HTMLUListElement>(null)

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: "smooth" })
  }, [lines])

  return (
    <ul ref={list} aria-live="polite" className="flex w-full flex-1 flex-col gap-2 overflow-y-auto">
      {lines.map(({ who, text }, index) => (
        <li
          key={index}
          className={cn(
            "max-w-[85%] animate-rise-in rounded-lg px-3.5 py-2.5 text-start leading-relaxed break-words",
            who === "player" ? "self-end bg-[#ffd166] text-[#171927]" : "self-start bg-white/10"
          )}
        >
          {who === "player" && <span className="sr-only">{t("you")}: </span>}
          {text}
        </li>
      ))}
    </ul>
  )
}
