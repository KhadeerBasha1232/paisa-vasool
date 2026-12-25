import type { ReactNode } from "react"
import { RiLock2Line } from "@remixicon/react"

import { CharacterAvatar } from "@/components/characters/character-avatar"
import { backgrounds } from "@/components/characters/looks"
import type { Mood } from "@/types/game"

export interface ToolCardProps {
  id?: string
  character: string
  mood: Mood
  title: string
  text: string
  /** What happens to anything the player adds. Left out when nothing is sent anywhere. */
  privacy?: string
  /** Set where the page already has a main heading */
  under?: boolean
  children: ReactNode
}

/** A real-life tool, introduced by one of the characters. */
export function ToolCard({ id, character, mood, title, text, privacy, under, children }: ToolCardProps) {
  const Heading = under ? "h2" : "h1"
  return (
    <section
      id={id}
      className="group flex min-w-0 animate-rise-in scroll-mt-24 flex-col overflow-hidden rounded-xl border bg-card transition-colors hover:border-primary/25"
    >
      <header
        className="flex items-end gap-2 overflow-hidden ps-5 sm:ps-6"
        style={{ background: backgrounds[character] }}
      >
        <div className="min-w-0 flex-1 self-center py-5">
          <Heading className="heading text-2xl leading-tight break-words sm:text-3xl">{title}</Heading>
          <p className="mt-1.5 leading-relaxed">{text}</p>
        </div>
        <CharacterAvatar
          character={character}
          mood={mood}
          bare
          alive
          className="mt-6 -mb-1.5 size-28 shrink-0 transition-transform duration-500 group-hover:scale-105 sm:size-36"
        />
      </header>
      <div className="flex flex-1 flex-col items-start gap-4 p-5 sm:p-6">{children}</div>
      {privacy && (
        <p className="flex gap-2.5 border-t bg-secondary/50 px-5 py-3.5 text-sm leading-relaxed text-muted-foreground sm:px-6">
          <RiLock2Line className="mt-0.5 size-4.5 shrink-0" />
          <span className="min-w-0">{privacy}</span>
        </p>
      )}
    </section>
  )
}
