import { cn } from "@/lib/utils"

export interface OrnamentProps {
  className?: string
}

/** A lotus over a fine line, used above headings. */
export function Ornament({ className }: OrnamentProps) {
  return (
    <svg
      viewBox="0 0 220 44"
      className={cn("w-44", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M4 36h76M140 36h76" />
      <path d="M110 6c8 9 8 21 0 30-8-9-8-21 0-30Z" fill="currentColor" stroke="none" />
      <path d="M100 36c-9-4-13-12-12-22 8 3 13 11 12 22ZM120 36c9-4 13-12 12-22-8 3-13 11-12 22Z" />
      <path d="M94 37c-9 1-16-3-20-11 9-1 17 3 20 11ZM126 37c9 1 16-3 20-11-9-1-17 3-20 11Z" />
      <circle cx="66" cy="28" r="1.6" fill="currentColor" stroke="none" />
      <circle cx="154" cy="28" r="1.6" fill="currentColor" stroke="none" />
    </svg>
  )
}
