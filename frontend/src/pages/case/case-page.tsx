import { RiArrowLeftLine } from "@remixicon/react"
import { Link, Navigate, useParams, useSearchParams } from "react-router"

import { useLanguage } from "@/hooks/use-language"
import { isReady, useCases } from "@/lib/cases"
import { CaseSteps } from "@/pages/case/components/case-steps"
import { CheckStep } from "@/pages/case/components/check-step"
import { DeleteCase } from "@/pages/case/components/delete-case"
import { DoStep } from "@/pages/case/components/do-step"
import { DoneStep } from "@/pages/case/components/done-step"
import { PlanStep } from "@/pages/case/components/plan-step"
import { RehearseStep } from "@/pages/case/components/rehearse-step"
import { canOpen, isStep, nextStep } from "@/pages/case/lib/steps"
import { paths } from "@/routes/paths"

/** One real problem, from the first worry to the money kept. */
export default function CasePage() {
  const { t } = useLanguage()
  const { id = "" } = useParams()
  const [search] = useSearchParams()
  const item = useCases().find((saved) => saved.id === id)
  if (!item) return <Navigate to={paths.cases} replace />

  const wanted = search.get("step")
  const step = isStep(wanted) && canOpen(wanted, item) ? wanted : nextStep(item)

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-5 pt-2 pb-16 lg:px-8 lg:pt-6">
      <Link
        to={paths.cases}
        className="group flex w-fit items-center gap-1 py-2 font-medium transition-transform active:scale-95"
      >
        <RiArrowLeftLine className="size-5 transition-transform group-hover:-translate-x-1" />{" "}
        {t("caseTitle")}
      </Link>
      <h1 className="heading text-4xl break-words sm:text-5xl">{item.topic || t("caseNew")}</h1>
      <CaseSteps item={item} current={step} />
      {step === "check" && <CheckStep key={item.id} item={item} />}
      {isReady(item) && item.plan && (
        <>
          {step === "plan" && <PlanStep item={item} plan={item.plan} />}
          {step === "rehearse" && <RehearseStep item={item} />}
          {step === "do" && <DoStep item={item} />}
          {step === "done" && <DoneStep item={item} />}
        </>
      )}
      <DeleteCase id={item.id} />
    </main>
  )
}
