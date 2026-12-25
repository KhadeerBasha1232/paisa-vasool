import { cn } from "@/lib/utils"
import type { Mood } from "@/types/game"

export interface LandlordAvatarProps {
  mood: Mood
  className?: string
}

/** Eyebrow, eye and mouth shapes for each mood. */
const faces: Record<Mood, { brows: [string, string]; mouth: string; eyes: number }> = {
  warm: {
    brows: ["M66 84q12-8 24-3", "M110 81q12-5 24 3"],
    mouth: "M84 134q16 12 32 0",
    eyes: 1,
  },
  happy: {
    brows: ["M66 80q12-10 24-4", "M110 76q12-6 24 4"],
    mouth: "M80 131q20 22 40 0Z",
    eyes: 0.35,
  },
  hurt: {
    brows: ["M66 88q12-10 24-11", "M110 77q12 1 24 11"],
    mouth: "M86 140q14-9 28 0",
    eyes: 0.8,
  },
  annoyed: {
    brows: ["M66 83q12-1 24 2", "M110 78q12-8 24-3"],
    mouth: "M86 137q14 1 28-4",
    eyes: 0.6,
  },
  angry: {
    brows: ["M66 77q12 3 25 11", "M109 88q13-8 25-11"],
    mouth: "M82 141q18-14 36 0Z",
    eyes: 0.9,
  },
}

/** Mr. Khanna. His mouth opens with the --voice CSS variable, from 0 to 1. */
export function LandlordAvatar({ mood, className }: LandlordAvatarProps) {
  const face = faces[mood]
  return (
    <svg viewBox="0 0 200 200" className={cn("overflow-visible", className)} aria-hidden="true">
      <defs>
        <clipPath id="landlord-frame">
          <circle cx="100" cy="100" r="96" />
        </clipPath>
      </defs>
      <circle cx="100" cy="100" r="96" fill="#fff4e8" />
      <g clipPath="url(#landlord-frame)">
        {/* Kurta and waistcoat */}
        <path d="M26 214c2-40 32-54 74-54s72 14 74 54Z" fill="#fbfbff" />
        <path
          d="M26 214c2-36 22-50 52-53l14 53ZM174 214c-2-36-22-50-52-53l-14 53Z"
          fill="#3a3f5c"
        />
        <path d="M86 156h28v14q-14 12-28 0Z" fill="#c98f63" />
        {/* Head */}
        <ellipse cx="52" cy="106" rx="9" ry="13" fill="#cf966b" />
        <ellipse cx="148" cy="106" rx="9" ry="13" fill="#cf966b" />
        <path
          d="M54 92c0-36 20-54 46-54s46 18 46 54c0 40-18 70-46 70S54 132 54 92Z"
          fill="#dda478"
        />
        {/* Grey hair around a bald top */}
        <path
          d="M50 100c-6-30 4-52 22-60-8 12-13 28-13 56ZM150 100c6-30-4-52-22-60 8 12 13 28 13 56Z"
          fill="#c9cbd6"
        />
        <path
          d="M84 44q16-7 32 0"
          stroke="#eebd96"
          strokeWidth="4"
          fill="none"
          strokeLinecap="round"
        />
        {mood === "angry" && (
          <>
            <circle cx="70" cy="122" r="11" fill="#e2563b" opacity="0.35" />
            <circle cx="130" cy="122" r="11" fill="#e2563b" opacity="0.35" />
          </>
        )}
        {/* Eyes and glasses */}
        {[79, 121].map((x) => (
          <g key={x}>
            <circle
              cx={x}
              cy="101"
              r="17"
              fill="#ffffff"
              fillOpacity="0.55"
              stroke="#2c2f45"
              strokeWidth="3"
            />
            <ellipse
              cx={x}
              cy="102"
              rx="5"
              ry={5.5 * face.eyes}
              fill="#1e2033"
              className="transition-all duration-300"
            />
          </g>
        ))}
        <path d="M96 100q4-4 8 0" stroke="#2c2f45" strokeWidth="3" fill="none" />
        {face.brows.map((brow) => (
          <path
            key={brow}
            d={brow}
            stroke="#9a9db0"
            strokeWidth="6"
            fill="none"
            strokeLinecap="round"
          />
        ))}
        <path
          d="M100 106q-9 15 1 17"
          stroke="#b87a4f"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
        {/* Mouth, which opens as he speaks, under a moustache */}
        <ellipse
          cx="100"
          cy="138"
          rx="12"
          ry="10"
          fill="#6d2323"
          style={{ transform: "scaleY(var(--voice, 0))", transformOrigin: "100px 134px" }}
        />
        <path
          d={face.mouth}
          stroke="#7c3a2a"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill={face.mouth.endsWith("Z") ? "#ffffff" : "none"}
        />
        <path
          d="M100 124c-10-5-24-1-30 9 10 1 22 1 30-4 8 5 20 5 30 4-6-10-20-14-30-9Z"
          fill="#b4b7c6"
        />
        {mood === "hurt" && <path d="M66 118q-5 8 0 11 5-3 0-11Z" fill="#7fb4ff" />}
      </g>
    </svg>
  )
}
