import { useEffect, useRef } from "react"

import { TypingDots } from "@/components/typing-dots"
import { cn } from "@/lib/utils"
import { TwistBanner } from "@/pages/play/components/twist-banner"
import type { Message } from "@/pages/play/hooks/use-game"

export interface ConversationProps {
  messages: Message[]
  characterName: string
  /** The second character in the boss fight */
  partnerName?: string
  playerName: string
  /** Shows dots while a reply is on its way */
  thinking: boolean
  className?: string
}

/** Live captions for both sides. Scrolls to the newest line. */
export function Conversation({
  messages,
  characterName,
  partnerName,
  playerName,
  thinking,
  className,
}: ConversationProps) {
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    box.current?.scrollTo({ top: box.current.scrollHeight, behavior: "smooth" })
  }, [messages, thinking])

  // Keeps the newest line in view when a phone keyboard or the facts list takes up space
  useEffect(() => {
    const element = box.current
    if (!element) return
    const observer = new ResizeObserver(() => element.scrollTo({ top: element.scrollHeight }))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={box}
      role="log"
      tabIndex={0}
      aria-label={characterName}
      className={cn(
        "relative flex [scrollbar-width:none] flex-col gap-3 overflow-y-auto outline-none",
        className
      )}
    >
      <div className="mt-auto" />
      {messages.map((message, index) => {
        if (message.from === "twist") return <TwistBanner key={index} twist={message.twist} />
        const isPlayer = message.from === "player"
        const name = message.from === "partner" ? partnerName : characterName
        return (
          <p
            key={index}
            className={cn(
              "max-w-[88%] animate-rise-in rounded-xl px-4 py-2.5 leading-relaxed lg:text-lg",
              isPlayer
                ? "ms-auto rounded-ee-sm bg-primary text-primary-foreground"
                : "me-auto rounded-es-sm border bg-card"
            )}
          >
            {/* With two people on the call, everyone needs to see who said it */}
            <span
              className={
                partnerName && !isPlayer ? "block text-sm font-semibold text-[#b84a00]" : "sr-only"
              }
            >
              {isPlayer ? playerName : name}
              {partnerName && !isPlayer ? "" : ": "}
            </span>
            {message.text}
          </p>
        )
      })}
      {thinking && <TypingDots className="animate-rise-in border bg-card" />}
    </div>
  )
}
