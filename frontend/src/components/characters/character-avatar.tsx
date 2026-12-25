import { useId } from "react"

import { looks } from "@/components/characters/looks"
import { cn } from "@/lib/utils"
import type { Mood } from "@/types/game"

export interface CharacterAvatarProps {
  /** The level id */
  character: string
  mood: Mood
  /** Leaves out the round background, for use on a coloured panel */
  bare?: boolean
  className?: string
}

const HEAD = "M63 88C63 62 79 48 100 48S137 62 137 88C137 119 121 141 100 141S63 119 63 88Z"
const DARK = "#241d2b"

/** Eyebrow, eye and mouth shapes for each mood. */
const faces: Record<Mood, { brows: [string, string]; mouth: string; eyes: number }> = {
  warm: {
    brows: ["M76 82q8-5 17-2", "M107 80q9-3 17 2"],
    mouth: "M89 119q11 9 22 0",
    eyes: 1,
  },
  happy: {
    brows: ["M76 79q8-7 17-3", "M107 76q9-4 17 3"],
    mouth: "M86 116q14 4 28 0q-2 14-14 14t-14-14Z",
    eyes: 0,
  },
  hurt: {
    brows: ["M76 85q8-6 17-8", "M107 77q9 2 17 8"],
    mouth: "M91 123q9-6 18 0",
    eyes: 0.9,
  },
  annoyed: {
    brows: ["M76 82q9-1 17 2", "M107 80q8-7 17-3"],
    mouth: "M90 121q10 1 20-4",
    eyes: 0.75,
  },
  angry: {
    brows: ["M76 79l17 6", "M107 85l17-6"],
    mouth: "M89 124q11-8 22 0",
    eyes: 0.85,
  },
}

/** A level's character. The mouth opens with the --voice CSS variable, from 0 to 1. */
export function CharacterAvatar({
  character,
  mood,
  bare = false,
  className,
}: CharacterAvatarProps) {
  const id = useId()
  const face = faces[mood]
  const look = looks[character] ?? looks.landlord

  return (
    <svg
      viewBox="0 0 200 200"
      className={cn("shrink-0", !bare && "rounded-full", className)}
      style={bare ? { overflow: "visible" } : { background: look.background }}
      aria-hidden="true"
    >
      <clipPath id={id}>
        <path d={HEAD} />
      </clipPath>
      {look.back}
      <path d="M87 128h26v30q-13 14-26 0Z" fill={look.skin} />
      <path d="M87 132h26v10q-13 11-26 2Z" fill={look.shade} />
      {look.clothes}

      <g className="character-head">
        <ellipse cx="62" cy="96" rx="6.5" ry="9.5" fill={look.shade} />
        <ellipse cx="138" cy="96" rx="6.5" ry="9.5" fill={look.shade} />
        <path d={HEAD} fill={look.skin} />
        <g clipPath={`url(#${id})`}>
          {/* Soft light from the left */}
          <path d="M126 44C132 80 130 118 104 144H144V44Z" fill={look.shade} opacity="0.28" />
          <g fill="#e2563b" opacity={mood === "angry" ? 0.4 : 0.16}>
            <circle cx="75" cy="110" r="9" />
            <circle cx="125" cy="110" r="9" />
          </g>
        </g>

        <path
          d="M100 95q-6 11 1 13"
          stroke={look.shade}
          strokeWidth="2.5"
          fill="none"
          strokeLinecap="round"
        />
        {[85, 115].map((x) => (
          <g key={x} className="character-eye">
            {face.eyes === 0 ? (
              <path
                d={`M${x - 6} 96q6-8 12 0`}
                stroke={DARK}
                strokeWidth="3"
                fill="none"
                strokeLinecap="round"
              />
            ) : (
              <>
                <ellipse cx={x} cy="95" rx="4.2" ry={5.4 * face.eyes} fill={DARK} />
                <circle cx={x + 1.4} cy={93.4} r="1.3" fill="#ffffff" />
              </>
            )}
          </g>
        ))}
        {look.lashes && (
          <path
            d="M79 91q3-4 9-3.5M121 91q-3-4-9-3.5M79 91l-3-2M121 91l3-2"
            stroke={DARK}
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
          />
        )}
        {face.brows.map((brow) => (
          <path
            key={brow}
            d={brow}
            stroke={look.brow}
            strokeWidth={look.lashes ? 2.6 : 4}
            fill="none"
            strokeLinecap="round"
          />
        ))}
        {look.glasses && (
          <g fill="#ffffff" fillOpacity="0.22" stroke="#30344d" strokeWidth="2.4">
            <rect x="72" y="85" width="24" height="20" rx="8" />
            <rect x="104" y="85" width="24" height="20" rx="8" />
            <path d="M96 93q4-3 8 0M72 92l-8-2M128 92l8-2" fill="none" />
          </g>
        )}

        <ellipse
          cx="100"
          cy="122"
          rx="8"
          ry="8"
          fill="#6d2323"
          style={{ transform: "scaleY(var(--voice, 0))", transformOrigin: "100px 119px" }}
        />
        <path
          d={face.mouth}
          stroke={look.lips}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill={mood === "happy" ? "#ffffff" : "none"}
        />
        {look.moustache && (
          <path
            d="M100 110C93 107 83 110 78 117C86 119 95 118 100 114C105 118 114 119 122 117C117 110 107 107 100 110Z"
            fill={look.moustache}
          />
        )}
        {mood === "hurt" && <path d="M76 103q-4 6 0 9 4-3 0-9Z" fill="#7fb4ff" />}
        {look.front}
      </g>
    </svg>
  )
}
