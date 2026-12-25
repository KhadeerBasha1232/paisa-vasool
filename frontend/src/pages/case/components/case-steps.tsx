import { RiCheckLine } from "@remixicon/react"
import { Link } from "react-router"

import { useLanguage } from "@/hooks/use-language"
import { cn } from "@/lib/utils"
import { canOpen, stepNames, steps, type Step } from "@/pages/case/lib/steps"
import { paths } from "@/routes/paths"
import type { MoneyCase } from "@/types/case"

export interface CaseStepsProps {
  item: MoneyCase
  current: Step
}

/** The five steps. Names fit on wide screens, and phones show only the current one. */
export function CaseSteps({ item, current }: CaseStepsProps) {
  const { t } = useLanguage()
  const place = steps.indexOf(current)
  return (
    <nav aria-label={t("caseTitle")} className="flex flex-col gap-2">
      <p className="text-sm font-medium">
        {t("stepOf", { step: place + 1, total: steps.length })}
        <span className="sm:hidden"> · {t(stepNames[current])}</span>
      </p>
      <ol className="grid grid-cols-5 gap-1.5 sm:gap-3">
        {steps.map((step, index) => {
          const open = canOpen(step, item)
          const inside = (
            <>
              <span
                className={cn(
                  "h-1.5 w-full rounded-full transition-colors",
                  index <= place ? "bg-saffron" : "bg-primary/15"
                )}
              />
              <span className="hidden items-center gap-1 sm:flex">
                {t(stepNames[step])}
                {index < place && <RiCheckLine className="size-4 text-gain" />}
              </span>
            </>
          )
          const look = "flex flex-col gap-1.5 rounded-sm py-2 text-sm"
          return (
            <li key={step}>
              {open ? (
                <Link
                  to={paths.case(item.id, step)}
                  replace
                  aria-label={t(stepNames[step])}
                  aria-current={step === current ? "step" : undefined}
                  className={cn(
                    look,
                    "outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                    step === current && "font-semibold"
                  )}
                >
                  {inside}
                </Link>
              ) : (
                <span className={cn(look, "text-muted-foreground")}>{inside}</span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
