import { cn } from "@/lib/utils"

export interface UnknownAvatarProps {
  className?: string
}

/** A caller nobody has seen yet. */
export function UnknownAvatar({ className }: UnknownAvatarProps) {
  return (
    <svg viewBox="0 0 200 200" className={cn("shrink-0", className)} aria-hidden="true">
      <circle cx="100" cy="100" r="96" fill="#2c3044" />
      <path d="M34 170c6-32 30-44 66-44s60 12 66 44a96 96 0 0 1-132 0Z" fill="#171927" />
      <ellipse cx="100" cy="84" rx="38" ry="46" fill="#171927" />
      <text
        x="100"
        y="108"
        textAnchor="middle"
        fontSize="68"
        fontFamily="var(--font-heading)"
        fill="#ff7a14"
      >
        ?
      </text>
    </svg>
  )
}
