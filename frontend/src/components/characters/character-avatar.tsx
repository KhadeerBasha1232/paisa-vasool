import type { CSSProperties } from "react"

import { backgrounds, portraitUrl, portraitZoom } from "@/components/characters/looks"
import { cn } from "@/lib/utils"
import type { Mood } from "@/types/game"

export interface CharacterAvatarProps {
  /** The level id, or "partner" for the second character in the boss fight */
  character: string
  mood: Mood
  /** Leaves out the round background, for use on a coloured panel */
  bare?: boolean
  /** Blinks, breathes and moves its mouth with the --voice CSS variable, from 0 to 1 */
  alive?: boolean
  className?: string
}

/** Fades a mouth picture in once the voice is louder than `from`. */
function mouth(from: number): CSSProperties {
  return { opacity: `clamp(0, calc((var(--voice, 0) - ${from}) * 9), 1)` }
}

/** A character, drawn in advance by scripts/characters. */
export function CharacterAvatar({
  character,
  mood,
  bare = false,
  alive = false,
  className,
}: CharacterAvatarProps) {
  const picture = "absolute inset-0 size-full object-cover"
  return (
    <span
      className={cn("relative block shrink-0", !bare && "overflow-hidden rounded-full", className)}
      style={bare ? undefined : { background: backgrounds[character] ?? backgrounds.landlord }}
      aria-hidden="true"
    >
      <span
        className={cn("character-pose absolute inset-0", alive && "animate-breathe")}
        style={{ scale: portraitZoom(character) }}
      >
        <img src={portraitUrl(character, mood)} alt="" draggable={false} className={picture} />
        {alive && (
          <>
            <img
              src={portraitUrl(character, mood, "blink")}
              alt=""
              draggable={false}
              className={cn(picture, "animate-blink opacity-0")}
            />
            <img
              src={portraitUrl(character, mood, 1)}
              alt=""
              draggable={false}
              className={picture}
              style={mouth(0.06)}
            />
            <img
              src={portraitUrl(character, mood, 2)}
              alt=""
              draggable={false}
              className={picture}
              style={mouth(0.26)}
            />
          </>
        )}
      </span>
    </span>
  )
}
