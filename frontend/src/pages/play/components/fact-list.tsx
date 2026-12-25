import type { CSSProperties } from "react"

import { cn } from "@/lib/utils"
import { factIcon } from "@/pages/play/lib/fact-icons"
import type { Fact } from "@/types/game"

export interface FactListProps {
  facts: Fact[]
  className?: string
}

export function FactList({ facts, className }: FactListProps) {
  return (
    <ul className={cn("grid grid-cols-1 gap-3 short:gap-2", className)}>
      {facts.map((fact, index) => {
        const Icon = factIcon(fact.icon)
        return (
          <li
            key={fact.icon}
            className="group flex animate-rise-in items-center gap-3 rounded-lg border bg-card p-4 text-start transition-colors hover:border-primary/25 short:py-2.5"
            style={{ "--delay": `${100 + index * 70}ms` } as CSSProperties}
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6">
              <Icon className="size-5" />
            </span>
            <span className="min-w-0 leading-relaxed wrap-anywhere">{fact.text}</span>
          </li>
        )
      })}
    </ul>
  )
}
