import { Link, type LinkProps } from "react-router"

import { pillClass, type PillTone } from "@/lib/pill-class"

export interface PillLinkProps extends LinkProps {
  tone?: PillTone
  className?: string
}

/** A link that looks like a PillButton. */
export function PillLink({ tone = "dark", className, ...props }: PillLinkProps) {
  return <Link className={pillClass(tone, className)} {...props} />
}
