import type { CSSProperties } from "react"

import { cn } from "@/lib/utils"

const HEIGHTS = [40, 75, 100, 60, 90, 45, 80, 55, 30]

export interface SoundWaveProps {
  /** The bars move while somebody is talking */
  active: boolean
  className?: string
}

export function SoundWave({ active, className }: SoundWaveProps) {
  return (
    <span className={cn("flex h-6 items-center gap-1", className)} aria-hidden="true">
      {HEIGHTS.map((height, index) => (
        <span
          key={index}
          className={cn(
            "w-1 rounded-full bg-current transition-[height] duration-300",
            active && "animate-wave"
          )}
          style={
            {
              height: active ? `${height}%` : "18%",
              "--delay": `${index * -130}ms`,
            } as CSSProperties
          }
        />
      ))}
    </span>
  )
}
