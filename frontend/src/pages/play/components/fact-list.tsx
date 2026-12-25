import type { CSSProperties } from "react"
import {
  RiBarChart2Line,
  RiBillLine,
  RiCalendarLine,
  RiChat3Line,
  RiDropLine,
  RiFileTextLine,
  RiGiftLine,
  RiHome4Line,
  RiImageLine,
  RiLightbulbLine,
  RiMailLine,
  RiMailSendLine,
  RiMapPinLine,
  RiMoneyRupeeCircleLine,
  RiSmartphoneLine,
  RiSpeedUpLine,
  RiTaxiLine,
  type RemixiconComponentType,
} from "@remixicon/react"

import { cn } from "@/lib/utils"
import type { Fact } from "@/types/game"

export interface FactListProps {
  facts: Fact[]
  className?: string
}

const icons: Record<string, RemixiconComponentType> = {
  agreement: RiFileTextLine,
  photo: RiImageLine,
  tap: RiDropLine,
  bill: RiBillLine,
  route: RiMapPinLine,
  app: RiSmartphoneLine,
  auto: RiTaxiLine,
  cash: RiMoneyRupeeCircleLine,
  chat: RiChat3Line,
  home: RiHome4Line,
  calendar: RiCalendarLine,
  letter: RiMailSendLine,
  mail: RiMailLine,
  chart: RiBarChart2Line,
  speed: RiSpeedUpLine,
  gift: RiGiftLine,
}

export function FactList({ facts, className }: FactListProps) {
  return (
    <ul className={cn("grid grid-cols-1 gap-3 short:gap-2", className)}>
      {facts.map((fact, index) => {
        const Icon = icons[fact.icon] ?? RiLightbulbLine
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
