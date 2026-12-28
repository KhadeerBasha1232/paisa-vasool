import { useState } from "react"

import { RupeeInput } from "@/components/rupee-input"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useLanguage } from "@/hooks/use-language"
import { formatRupees } from "@/lib/format-rupees"
import { showDay } from "@/lib/show-day"
import { pricesOf, useSpending } from "@/lib/spending"
import { cn } from "@/lib/utils"

/** What the player paid for the same thing before, so a new price can be questioned. */
export function LastPrice() {
  const { t, language } = useLanguage()
  const items = useSpending()
  const [name, setName] = useState("")
  const [price, setPrice] = useState<number | null>(null)
  const found = pricesOf(items, name)
  const change = found && price ? price - found.last.amount : null

  return (
    <section
      id="last"
      className="flex scroll-mt-24 flex-col gap-4 rounded-xl border bg-card p-5 sm:p-6"
    >
      <header>
        <h2 className="heading text-2xl">{t("lastTitle")}</h2>
        <p className="mt-1 leading-relaxed text-muted-foreground">{t("lastText")}</p>
      </header>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="last-name">{t("savingsWhat")}</Label>
          <Input
            id="last-name"
            value={name}
            maxLength={40}
            autoComplete="off"
            className="h-11 text-base"
            onChange={(event) => setName(event.target.value)}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="last-price">{t("lastNow")}</Label>
          <RupeeInput id="last-price" value={price} onChange={setPrice} />
        </div>
      </div>
      {name.trim().length >= 2 && (
        <div role="status" className="flex flex-col gap-1 leading-relaxed">
          {found ? (
            <>
              <p>
                {t("lastPaid", {
                  amount: formatRupees(found.last.amount),
                  name: found.last.name,
                  date: showDay(found.last.day, language),
                })}
              </p>
              {found.lowest.amount < found.last.amount && (
                <p>{t("lastLowest", { amount: formatRupees(found.lowest.amount) })}</p>
              )}
              {change !== null && (
                <p className={cn("text-lg font-semibold", change > 0 ? "text-[#b84a00]" : "text-gain")}>
                  {change > 0
                    ? t("lastMore", { amount: formatRupees(change) })
                    : t("lastFine")}
                </p>
              )}
            </>
          ) : (
            <p>{t("lastNone")}</p>
          )}
        </div>
      )}
    </section>
  )
}
