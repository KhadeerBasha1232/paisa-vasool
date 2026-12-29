import { useState } from "react"
import { RiAddLine, RiCloseLine } from "@remixicon/react"

import { ExactInput } from "@/components/exact-input"
import { PillButton } from "@/components/pill-button"
import { Input } from "@/components/ui/input"
import { useCheckTexts } from "@/hooks/use-check-texts"
import { useLanguage } from "@/hooks/use-language"
import { dishShares, type Dish } from "@/lib/account-checks"
import { formatExact } from "@/lib/format-rupees"
import { newId } from "@/lib/new-id"
import { toPaise, toRupees } from "@/lib/paise"
import { cn } from "@/lib/utils"
import { AmountField } from "@/pages/protect/components/checks/amount-field"
import { CheckResult } from "@/pages/protect/components/checks/check-result"
import { MoneyCheck } from "@/pages/protect/components/checks/money-check"

const MAX_NAMES = 11
const newDish = (name = "", amount: number | null = null, people: number[] = []): Dish => ({
  id: newId(),
  name,
  amount,
  people,
})

export interface DishSharesProps {
  /** Hands over the bill and what each of the others owes */
  onUse: (total: number, others: { name: string; own: number }[]) => void
}

/** Each dish goes only to those who had it, and every paisa has to match the bill. */
export function DishShares({ onUse }: DishSharesProps) {
  const { t } = useLanguage()
  const c = useCheckTexts()
  /** The others. The player is always the first person. */
  const [names, setNames] = useState([""])
  const [dishes, setDishes] = useState(() => [newDish()])
  const [bill, setBill] = useState<number | null>(null)
  const everyone = [t("you"), ...names.map((name, index) => name.trim() || `${index + 2}`)]
  const set = (id: string, change: Partial<Dish>) =>
    setDishes(dishes.map((dish) => (dish.id === id ? { ...dish, ...change } : dish)))
  const lines = toRupees(dishes.reduce((sum, { amount }) => sum + toPaise(amount ?? 0), 0))
  const isFilled = dishes.every(({ amount, people }) => amount !== null && people.length > 0)
  const shares = dishShares(dishes, everyone.length)
  const isMatch = isFilled && bill !== null && toPaise(bill) === toPaise(lines)
  const isNamed = names.every((name) => name.trim())

  return (
    <MoneyCheck
      name="dishes"
      title="dishTitle"
      text="dishText"
      onExample={() => {
        setNames(["Asha"])
        setDishes([
          newDish("Paneer tikka", 200, [0, 1]),
          newDish(c("bluffDelivery"), 10, [0, 1]),
          newDish("Kulfi", 90, [1]),
        ])
        setBill(300)
      }}
    >
      <div className="flex w-full flex-wrap items-center gap-2">
        <span className="rounded-lg bg-secondary px-3 py-2 font-medium">{t("you")}</span>
        {names.map((name, index) => (
          <Input
            key={index}
            aria-label={t("splitName")}
            placeholder={t("splitName")}
            value={name}
            maxLength={30}
            autoComplete="off"
            className="h-11 w-32 text-base"
            onChange={(event) =>
              setNames(names.map((one, place) => (place === index ? event.target.value : one)))
            }
          />
        ))}
        {names.length < MAX_NAMES && (
          <PillButton
            type="button"
            tone="light"
            className="min-h-10 text-sm"
            onClick={() => setNames([...names, ""])}
          >
            <RiAddLine /> {t("splitAdd")}
          </PillButton>
        )}
      </div>
      <ul className="flex w-full flex-col gap-3">
        {dishes.map((dish) => (
          <li key={dish.id} className="flex flex-col gap-3 rounded-xl border p-3">
            <div className="flex items-center gap-2">
              <Input
                aria-label={t("rowName")}
                placeholder={t("rowName")}
                value={dish.name}
                maxLength={40}
                autoComplete="off"
                className="h-11 min-w-0 flex-1 text-base"
                onChange={(event) => set(dish.id, { name: event.target.value })}
              />
              <ExactInput
                label={t("rowAmount")}
                className="w-28 shrink-0"
                value={dish.amount === null ? null : Math.abs(dish.amount)}
                onChange={(amount) =>
                  set(dish.id, {
                    amount: amount !== null && (dish.amount ?? 0) < 0 ? -amount : amount,
                  })
                }
              />
              <button
                type="button"
                aria-label={`${t("remove")} ${dish.name}`}
                disabled={dishes.length === 1}
                onClick={() => setDishes(dishes.filter(({ id }) => id !== dish.id))}
                className="grid size-9 shrink-0 place-items-center rounded-full outline-none hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-30"
              >
                <RiCloseLine className="size-5" />
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="text-muted-foreground">{c("dishWho")}</span>
              {everyone.map((name, place) => {
                const isIn = dish.people.includes(place)
                return (
                  <button
                    key={place}
                    type="button"
                    aria-pressed={isIn}
                    onClick={() =>
                      set(dish.id, {
                        people: isIn
                          ? dish.people.filter((one) => one !== place)
                          : [...dish.people, place],
                      })
                    }
                    className={cn(
                      "min-h-9 max-w-full truncate rounded-lg border px-3 font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                      isIn && "border-primary bg-primary text-primary-foreground"
                    )}
                  >
                    {name}
                  </button>
                )
              })}
              {dish.amount ? (
                <button
                  type="button"
                  aria-pressed={dish.amount < 0}
                  onClick={() => set(dish.id, { amount: -dish.amount! })}
                  className={cn(
                    "min-h-9 rounded-lg border border-dashed px-3 outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                    dish.amount < 0 && "border-gain bg-gain/10 font-medium text-gain"
                  )}
                >
                  {c("dishDiscount")}
                </button>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
      <PillButton type="button" tone="light" onClick={() => setDishes([...dishes, newDish()])}>
        <RiAddLine /> {c("dishAdd")}
      </PillButton>
      <AmountField label={c("dishBill")} value={bill} onChange={setBill} />
      {bill !== null && !isMatch && (
        <CheckResult
          title={
            isFilled
              ? c("dishGap", { lines: formatExact(lines), bill: formatExact(bill) })
              : c("dishLeft")
          }
          tone="ask"
        />
      )}
      {isMatch && (
        <CheckResult
          title={everyone
            .map((name, place) => `${name}: ${formatExact(shares[place])}`)
            .join(" · ")}
          tone="good"
        >
          <PillButton
            type="button"
            className="self-start"
            disabled={!isNamed || shares.some((share) => share < 0)}
            onClick={() =>
              onUse(
                bill,
                names
                  .map((name, index) => ({ name: name.trim(), own: shares[index + 1] }))
                  .filter(({ own }) => own > 0)
              )
            }
          >
            {c("dishUse")}
          </PillButton>
        </CheckResult>
      )}
    </MoneyCheck>
  )
}
