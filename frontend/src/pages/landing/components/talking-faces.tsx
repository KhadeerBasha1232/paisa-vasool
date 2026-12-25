import { useEffect, useRef, useState } from "react"

import { CharacterAvatar } from "@/components/characters/character-avatar"
import { SoundWave } from "@/components/sound-wave"
import { cn } from "@/lib/utils"
import type { Mood } from "@/types/game"

const faces: { character: string; mood: Mood; talking: Mood }[] = [
  { character: "repair", mood: "warm", talking: "happy" },
  { character: "landlord", mood: "annoyed", talking: "hurt" },
  { character: "hr", mood: "warm", talking: "annoyed" },
]

const TURN_MS = 2400

/** Three characters who take turns talking. */
export function TalkingFaces() {
  const [speaker, setSpeaker] = useState(0)
  const [inView, setInView] = useState(false)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting))
    if (box.current) observer.observe(box.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!inView || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const timer = setInterval(() => setSpeaker((last) => (last + 1) % faces.length), TURN_MS)
    return () => clearInterval(timer)
  }, [inView])

  return (
    <div
      ref={box}
      className="flex items-center justify-center gap-3 bg-linear-to-br from-saffron to-periwinkle px-5 py-10 sm:gap-6 sm:p-12"
    >
      {faces.map(({ character, mood, talking }, index) => {
        const active = inView && index === speaker
        return (
          <div
            key={character}
            className={cn(
              "flex w-1/3 max-w-40 flex-col items-center gap-4 transition duration-500",
              active ? "scale-110" : "scale-95 opacity-85"
            )}
          >
            <CharacterAvatar
              character={character}
              mood={active ? talking : mood}
              alive
              className={cn(
                "aspect-square w-full ring-4 transition-shadow duration-500",
                active ? "animate-talk ring-white" : "ring-white/40"
              )}
            />
            <SoundWave active={active} className="text-white" />
          </div>
        )
      })}
    </div>
  )
}
