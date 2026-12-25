import type { CSSProperties } from "react"
import type { RemixiconComponentType } from "@remixicon/react"

import { useLanguage, type TextKey } from "@/hooks/use-language"
import { cn } from "@/lib/utils"

export interface FlowNode {
  icon: RemixiconComponentType
  /** A Sarvam product by name, or who else does this part */
  by: "you" | "code" | (string & {})
  text: TextKey
}

export interface FlowChartProps {
  nodes: FlowNode[]
}

const looks = {
  you: { tile: "bg-primary text-primary-foreground", badge: "bg-primary text-primary-foreground" },
  code: { tile: "bg-[#d9f2e4] text-[#0c5a36]", badge: "bg-[#d9f2e4] text-[#0c5a36]" },
  sarvam: { tile: "bg-saffron text-white", badge: "bg-[#ffe4cc] text-[#8a3a00]" },
}

/** Steps joined by a moving line: down the page on phones, across it on wider screens. */
export function FlowChart({ nodes }: FlowChartProps) {
  const { t } = useLanguage()
  return (
    <ol className="flex flex-col lg:flex-row">
      {nodes.map(({ icon: Icon, by, text }, index) => {
        const look = by === "you" ? looks.you : by === "code" ? looks.code : looks.sarvam
        const delay = { "--delay": `${index * 450}ms` } as CSSProperties
        return (
          <li
            key={index}
            className="relative flex min-w-0 gap-4 pb-6 last:pb-0 lg:flex-1 lg:flex-col lg:items-center lg:gap-3 lg:px-2 lg:pb-0 lg:text-center"
          >
            {index < nodes.length - 1 && (
              <span
                className="absolute start-[1.4375rem] top-12 bottom-0 w-0.5 overflow-hidden bg-border lg:start-[calc(50%+1.5rem)] lg:top-[1.4375rem] lg:bottom-auto lg:h-0.5 lg:w-[calc(100%-3rem)]"
                aria-hidden="true"
              >
                <span
                  style={delay}
                  className="block size-full animate-flow-down bg-linear-to-b from-transparent to-saffron lg:animate-flow-across lg:bg-linear-to-r"
                />
              </span>
            )}
            <span
              className={cn("grid size-12 shrink-0 place-items-center rounded-full", look.tile)}
            >
              <Icon className="size-6" />
            </span>
            <div className="flex min-w-0 flex-col items-start gap-1.5 lg:items-center">
              <span className={cn("rounded-sm px-2 py-0.5 text-xs font-semibold", look.badge)}>
                {by === "you" ? t("you") : by === "code" ? t("byCode") : by}
              </span>
              <span className="max-w-full leading-snug break-words">{t(text)}</span>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
