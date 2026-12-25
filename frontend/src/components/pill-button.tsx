import type { ComponentProps } from "react"

import { Button } from "@/components/ui/button"
import { pillClass, type PillTone } from "@/lib/pill-class"

export interface PillButtonProps extends Omit<ComponentProps<typeof Button>, "variant" | "size"> {
  tone?: PillTone
  className?: string
}

/** The rounded main button used across the game. */
export function PillButton({ tone = "dark", className, ...props }: PillButtonProps) {
  return <Button className={pillClass(tone, className)} {...props} />
}
