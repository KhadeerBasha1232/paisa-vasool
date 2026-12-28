import type { ReactNode } from "react"

export interface TimeRingProps {
  /** From 0 to 1 */
  left: number
  label: string
  children: ReactNode
}

const RADIUS = 47
const LENGTH = 2 * Math.PI * RADIUS

/** A ring around the face that empties as the time runs out. */
export function TimeRing({ left, label, children }: TimeRingProps) {
  return (
    <div className="relative size-44" role="timer" aria-label={label}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full -rotate-90">
        <circle cx="50" cy="50" r={RADIUS} fill="none" strokeWidth="4" className="stroke-primary/10" />
        <circle
          cx="50"
          cy="50"
          r={RADIUS}
          fill="none"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={LENGTH}
          strokeDashoffset={LENGTH * (1 - left)}
          className="stroke-saffron transition-[stroke-dashoffset] duration-200 ease-linear"
        />
      </svg>
      <div className="absolute inset-3">{children}</div>
    </div>
  )
}
