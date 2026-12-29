import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const tones = {
  dark: "bg-linear-to-b from-[#3a3f5c] to-[#1e2033] text-white hover:brightness-125",
  light:
    "bg-linear-to-b from-white to-[#f0f1f5] text-primary ring-1 ring-primary/15 ring-inset hover:to-[#e6e8f2]",
  danger: "bg-destructive text-white hover:bg-destructive/90",
}

export type PillTone = keyof typeof tones

/** The rounded button look, shared by PillButton and PillLink. Set `min-h-*`, not `h-*`, so long words fit. */
export function pillClass(tone: PillTone, className?: string) {
  return cn(
    buttonVariants(),
    "h-auto min-h-12 max-w-full gap-2 rounded-full px-6 py-1.5 text-base leading-tight whitespace-normal transition duration-200 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-95 active:duration-75 [&_svg]:transition-transform hover:[&_svg:last-child]:translate-x-0.5 [&_svg:not([class*='size-'])]:size-5",
    tones[tone],
    className
  )
}
