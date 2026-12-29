import { RiArrowRightLine, RiChatQuoteLine, RiHandCoinLine, RiHand } from "@remixicon/react"

import { PillLink } from "@/components/pill-link"
import { useLanguage } from "@/hooks/use-language"
import type { ReadyCase } from "@/lib/cases"
import { formatRupees } from "@/lib/format-rupees"
import { CaseResearch } from "@/pages/case/components/case-research"
import { CaseRights } from "@/pages/case/components/case-rights"
import { paths } from "@/routes/paths"
import type { CasePlan } from "@/types/case"

export interface PlanStepProps {
  item: ReadyCase
  plan: CasePlan
}

/** What to say and in which order. */
export function PlanStep({ item, plan }: PlanStepProps) {
  const { t } = useLanguage()
  return (
    <div className="flex animate-rise-in flex-col gap-6">
      <section className="relative isolate overflow-hidden rounded-xl bg-primary p-6 text-primary-foreground sm:p-8">
        <div className="absolute -end-12 -top-16 -z-10 size-56 rounded-full bg-linear-to-br from-saffron to-periwinkle opacity-50 blur-3xl" />
        <h2 className="flex items-center gap-2 text-sm opacity-80">
          <RiChatQuoteLine className="size-4.5" /> {t("planOpenWith")}
        </h2>
        <p className="mt-2 text-xl leading-relaxed">
          {plan.opening || t("planOpeningPlain", { amount: formatRupees(item.target) })}
        </p>
      </section>

      {plan.points.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="heading text-2xl">{t("planPoints")}</h2>
          <ol className="flex flex-col gap-3">
            {plan.points.map(({ fact, line }, index) => (
              <li key={fact} className="flex gap-4 rounded-xl border bg-card p-4">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-saffron/15 font-semibold text-[#b84a00]">
                  {index + 1}
                </span>
                <span className="min-w-0 pt-0.5">
                  <span className="block text-lg leading-relaxed">{line || item.facts[fact]}</span>
                  {line && (
                    <span className="mt-1 block text-sm text-muted-foreground">
                      {item.facts[fact]}
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {plan.excuses.length > 0 && (
        <section className="flex flex-col gap-3">
          {plan.excuses.map(({ they_say: theySay, you_say: youSay }) => (
            <dl key={theySay} className="rounded-xl border bg-card p-4">
              <dt className="text-sm text-muted-foreground">
                {t("planIfTheySay")}
                <span className="mt-0.5 block text-base text-foreground italic">“{theySay}”</span>
              </dt>
              <dd className="mt-3 border-s-2 border-gain ps-3 text-sm text-muted-foreground">
                {t("planYouSay")}
                <span className="mt-0.5 block text-lg leading-relaxed text-foreground">
                  {youSay}
                </span>
              </dd>
            </dl>
          ))}
        </section>
      )}

      <CaseRights item={item} />
      <CaseResearch item={item} />

      <section className="flex gap-3 rounded-xl border border-saffron/30 bg-[#fff8f0] p-5">
        <RiHand className="mt-0.5 size-6 shrink-0 text-saffron" />
        <div className="min-w-0">
          <h2 className="font-semibold">{t("planWalkAway")}</h2>
          <p className="mt-1 leading-relaxed">{plan.walk_away || t("planWalkAwayPlain")}</p>
        </div>
      </section>

      <p className="flex gap-2 text-sm leading-relaxed text-muted-foreground">
        <RiHandCoinLine className="mt-0.5 size-4.5 shrink-0" /> {t("planNote")}
      </p>
      <PillLink to={paths.case(item.id, "rehearse")} className="min-h-13 text-lg">
        {t("caseStepRehearse")} <RiArrowRightLine />
      </PillLink>
    </div>
  )
}
