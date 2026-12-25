import type { CSSProperties } from "react"

export interface StrainMarksProps {
  /** How much the player has worn them down: 0 is calm, 3 is close to walking out */
  strain: number
}

// Down the temples, in percent of the portrait
const DROPS = [
  { left: 65, top: 26, size: 5, delay: 0 },
  { left: 30, top: 31, size: 4.2, delay: 900 },
  { left: 67, top: 44, size: 4, delay: 1700 },
]

/** Sweat that shows as patience runs out, over a CharacterAvatar of the same size. */
export function StrainMarks({ strain }: StrainMarksProps) {
  return (
    <span className="pointer-events-none absolute inset-0" aria-hidden="true">
      {DROPS.slice(0, strain).map(({ left, top, size, delay }) => (
        <svg
          key={left}
          viewBox="0 0 20 30"
          className="absolute animate-sweat"
          style={
            {
              left: `${left}%`,
              top: `${top}%`,
              width: `${size}%`,
              "--delay": `${delay}ms`,
            } as CSSProperties
          }
        >
          <path
            d="M10 1C14 10 18 15 18 20A8 8 0 0 1 2 20C2 15 6 10 10 1Z"
            fill="#bfe3ff"
            stroke="#7fb8e8"
            strokeWidth="1"
          />
          <ellipse cx="7" cy="19" rx="2" ry="4" fill="#ffffff" opacity="0.85" />
        </svg>
      ))}
    </span>
  )
}
