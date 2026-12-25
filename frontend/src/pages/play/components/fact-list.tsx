import {
  RiBillLine,
  RiDropLine,
  RiFileTextLine,
  RiImageLine,
  type RemixiconComponentType,
} from "@remixicon/react"

import { cn } from "@/lib/utils"
import type { Fact } from "@/types/game"

export interface FactListProps {
  facts: Fact[]
  className?: string
}

const icons: Record<Fact["icon"], RemixiconComponentType> = {
  agreement: RiFileTextLine,
  photo: RiImageLine,
  tap: RiDropLine,
  bill: RiBillLine,
}

export function FactList({ facts, className }: FactListProps) {
  return (
    <ul className={cn("grid grid-cols-1 gap-3", className)}>
      {facts.map((fact) => {
        const Icon = icons[fact.icon]
        return (
          <li key={fact.icon} className="flex gap-3 rounded-lg border bg-card p-4 text-start">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent">
              <Icon className="size-5" />
            </span>
            <span className="min-w-0 leading-relaxed">{fact.text}</span>
          </li>
        )
      })}
    </ul>
  )
}
