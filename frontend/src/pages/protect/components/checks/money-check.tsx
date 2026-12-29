import { useEffect, useRef, type ReactNode } from "react"
import { RiArrowDownSLine, RiFlaskLine } from "@remixicon/react"
import { useSearchParams } from "react-router"

import { PillButton } from "@/components/pill-button"
import { useCheckTexts, type CheckKey } from "@/hooks/use-check-texts"
import { useLanguage } from "@/hooks/use-language"

export interface MoneyCheckProps {
  /** `?try=name` opens this check, for links straight to it */
  name: string
  title: CheckKey
  text: CheckKey
  /** Fills in made-up amounts */
  onExample?: () => void
  children: ReactNode
}

/** One small sum on a tool's page, closed until someone needs it. */
export function MoneyCheck({ name, title, text, onExample, children }: MoneyCheckProps) {
  const { t } = useLanguage()
  const c = useCheckTexts()
  const isWanted = useSearchParams()[0].get("try") === name
  const box = useRef<HTMLDetailsElement>(null)
  const isReady = c(title) !== ""
  useEffect(() => {
    if (isWanted && isReady) box.current?.scrollIntoView({ block: "start" })
  }, [isWanted, isReady])
  if (!isReady) return null
  return (
    <details
      open={isWanted || undefined}
      ref={box}
      className="group/check w-full min-w-0 scroll-mt-24 rounded-xl border bg-card"
    >
      <summary className="flex cursor-pointer list-none items-start gap-3 rounded-xl p-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:p-5 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1">
          <span className="block text-lg leading-snug font-semibold">{c(title)}</span>
          <span className="mt-0.5 block leading-snug text-muted-foreground">{c(text)}</span>
        </span>
        <RiArrowDownSLine className="mt-0.5 size-6 shrink-0 transition-transform group-open/check:rotate-180" />
      </summary>
      <div className="flex flex-col items-start gap-4 border-t p-4 sm:p-5">
        {onExample && (
          <PillButton type="button" tone="light" className="min-h-10 text-sm" onClick={onExample}>
            <RiFlaskLine /> {t("tryExample")}
          </PillButton>
        )}
        {children}
      </div>
    </details>
  )
}
