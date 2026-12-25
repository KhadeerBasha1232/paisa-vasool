import { cn } from "@/lib/utils"
import { factIcon } from "@/pages/play/lib/fact-icons"
import type { Fact } from "@/types/game"

export interface FactChipsProps {
  label: string
  facts: Fact[]
  className?: string
}

/** The facts in one row that slides sideways, always in sight during a call. */
export function FactChips({ label, facts, className }: FactChipsProps) {
  return (
    <ul
      aria-label={label}
      tabIndex={0}
      className={cn(
        "-mx-5 flex shrink-0 snap-x scroll-px-5 [scrollbar-width:none] gap-2 overflow-x-auto px-5 outline-none lg:mx-0 lg:grid lg:grid-cols-2 lg:px-0",
        className
      )}
    >
      {facts.map((fact) => {
        const Icon = factIcon(fact.icon)
        return (
          <li
            key={fact.icon}
            className="flex w-64 shrink-0 snap-start items-center gap-2.5 rounded-lg border bg-card px-3 py-2 text-sm leading-snug lg:w-auto"
          >
            <Icon className="size-4.5 shrink-0 text-saffron" />
            <span className="min-w-0">{fact.text}</span>
          </li>
        )
      })}
    </ul>
  )
}
