import { useState, type FormEvent } from "react"
import { RiAddLine, RiArrowRightLine, RiCloseLine } from "@remixicon/react"

import { PillButton } from "@/components/pill-button"
import { PillLink } from "@/components/pill-link"
import { RupeeInput } from "@/components/rupee-input"
import { ToolCard } from "@/components/tool-card"
import { ToolPage } from "@/components/tool-page"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useLanguage } from "@/hooks/use-language"
import { useStartCase } from "@/hooks/use-start-case"
import { formatRupees } from "@/lib/format-rupees"
import { monthlyCosts, useMonthlyCosts } from "@/lib/monthly-costs"
import { cn } from "@/lib/utils"
import { RechargeCheck } from "@/pages/protect/components/checks/recharge-check"
import { SwitchCheck } from "@/pages/protect/components/checks/switch-check"
import { TiffinCalendar } from "@/pages/protect/components/checks/tiffin-calendar"
import { LowerPrice } from "@/pages/protect/components/lower-price"
import { paths } from "@/routes/paths"

/** What every monthly cost takes in a year. The player decides what they don't need. */
export default function SavingsPage() {
  const { t } = useLanguage()
  const startCase = useStartCase()
  const costs = useMonthlyCosts()
  const [name, setName] = useState("")
  const [amount, setAmount] = useState<number | null>(null)
  const total = costs.reduce((sum, cost) => sum + cost.amount, 0)
  const unused = costs.filter((cost) => !cost.used).reduce((sum, cost) => sum + cost.amount, 0)
  const largest = costs[0]?.amount ?? 1

  const add = (event: FormEvent) => {
    event.preventDefault()
    if (!name.trim() || !amount) return
    monthlyCosts.add(name.trim(), amount)
    setName("")
    setAmount(null)
  }

  return (
    <ToolPage>
      <ToolCard character="gym" mood="warm" title={t("savingsTitle")} text={t("savingsText")}>
        <form onSubmit={add} className="flex w-full flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="cost-name">{t("savingsWhat")}</Label>
              <Input
                id="cost-name"
                value={name}
                maxLength={40}
                placeholder={t("savingsWhatExample")}
                autoComplete="off"
                className="h-11 text-base"
                onChange={(event) => setName(event.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="cost-amount">{t("savingsCost")}</Label>
              <RupeeInput id="cost-amount" value={amount} onChange={setAmount} />
            </div>
          </div>
          <PillButton type="submit" disabled={!name.trim() || !amount}>
            <RiAddLine /> {t("savingsAdd")}
          </PillButton>
        </form>
        <PillLink to={paths.escape} tone="light" className="h-auto min-h-12 py-2">
          {t("escTitle")} <RiArrowRightLine />
        </PillLink>
      </ToolCard>

      {costs.length === 0 ? (
        <p className="text-center text-muted-foreground">{t("savingsNone")}</p>
      ) : (
        <>
          <section className="rounded-xl bg-primary p-6 text-primary-foreground">
            <p className="opacity-80">{t("savingsTotal")}</p>
            <p className="heading text-5xl tabular-nums">{formatRupees(total * 12)}</p>
            {unused > 0 && (
              <p className="mt-3 text-lg leading-relaxed text-[#ffb266]">
                {t("savingsCould", { amount: formatRupees(unused * 12) })}
              </p>
            )}
          </section>
          <ul className="flex flex-col gap-3">
            {costs.map((cost) => (
              <li key={cost.id} className="flex flex-col gap-3 rounded-xl border bg-card p-4">
                <div className="flex items-center gap-3">
                  <span className="min-w-0 flex-1 truncate text-lg font-semibold">{cost.name}</span>
                  <span className="font-semibold tabular-nums">
                    {t("savingsYear", { amount: formatRupees(cost.amount * 12) })}
                  </span>
                  <button
                    type="button"
                    aria-label={`${t("remove")} ${cost.name}`}
                    onClick={() => monthlyCosts.remove(cost.id)}
                    className="grid size-9 shrink-0 place-items-center rounded-full outline-none hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <RiCloseLine className="size-5" />
                  </button>
                </div>
                <span className="h-2 overflow-hidden rounded-full bg-secondary">
                  <span
                    className={cn("block h-full rounded-full", cost.used ? "bg-gain" : "bg-saffron")}
                    style={{ width: `${(cost.amount / largest) * 100}%` }}
                  />
                </span>
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="text-muted-foreground">{t("savingsUse")}</span>
                  {[true, false].map((used) => (
                    <button
                      key={String(used)}
                      type="button"
                      aria-pressed={cost.used === used}
                      onClick={() => monthlyCosts.setUsed(cost.id, used)}
                      className={cn(
                        "rounded-lg border px-3 py-1.5 font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                        cost.used === used && "border-primary bg-primary text-primary-foreground"
                      )}
                    >
                      {t(used ? "savingsUseYes" : "savingsUseNo")}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      startCase({
                        role: "company",
                        topic: t("savingsTopic", { name: cost.name }),
                        offer: cost.amount,
                      })
                    }
                    className="rounded-sm py-1.5 font-medium underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:ms-auto"
                  >
                    {t("savingsTalk")}
                  </button>
                </div>
                <LowerPrice cost={cost} />
              </li>
            ))}
          </ul>
        </>
      )}
      <TiffinCalendar />
      <RechargeCheck />
      <SwitchCheck />
    </ToolPage>
  )
}
