import { useEffect, useRef } from "react"
import type { ReactNode } from "react"

import { audioPlayer } from "@/lib/audio-player"
import { cn } from "@/lib/utils"
import type { Mood } from "@/types/game"

export interface VoiceOrbProps {
  mood: Mood
  listening: boolean
  children: ReactNode
  className?: string
}

const glows: Record<Mood, string> = {
  warm: "from-[#ffb266] to-[#aab6ff]",
  happy: "from-[#ffd166] to-[#8fe3b4]",
  hurt: "from-[#aab6ff] to-[#d9deff]",
  annoyed: "from-[#ff9d4d] to-[#c3b1ff]",
  angry: "from-[#ff4d2e] to-[#ff9d4d]",
}

/** A glow behind the character that grows with their voice, through the --voice variable. */
export function VoiceOrb({ mood, listening, children, className }: VoiceOrbProps) {
  const orb = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let frame = 0
    let voice = 0
    const update = () => {
      voice = voice * 0.7 + audioPlayer.level() * 0.3
      orb.current?.style.setProperty("--voice", voice.toFixed(3))
      frame = requestAnimationFrame(update)
    }
    frame = requestAnimationFrame(update)
    return () => cancelAnimationFrame(frame)
  }, [])

  return (
    <div ref={orb} className={cn("relative grid place-items-center", className)}>
      <div
        className={cn(
          "absolute inset-0 rounded-full bg-linear-to-b blur-2xl transition-colors duration-500",
          glows[mood]
        )}
        style={{ transform: "scale(calc(1.05 + var(--voice, 0) * 0.45))" }}
      />
      {listening && (
        <div className="absolute -inset-2 animate-ping rounded-full border-2 border-saffron/50" />
      )}
      <div className={cn("relative size-full", mood === "angry" && "animate-shake")} key={mood}>
        {children}
      </div>
    </div>
  )
}
