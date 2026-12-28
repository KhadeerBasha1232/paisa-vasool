import { useId, useState } from "react"

import { Label } from "@/components/ui/label"
import { useCheckTexts } from "@/hooks/use-check-texts"
import { formatExact } from "@/lib/format-rupees"
import { toPaise, toRupees } from "@/lib/paise"
import { homeCost, homeFlip } from "@/lib/plan-checks"
import { AmountField } from "@/pages/protect/components/checks/amount-field"
import { CheckResult } from "@/pages/protect/components/checks/check-result"
import { MoneyCheck } from "@/pages/protect/components/checks/money-check"

interface HomeDraft {
  rent: number | null
  trip: number | null
  deposit: number | null
}
const empty: HomeDraft = { rent: null, trip: null, deposit: null }

/** Two homes with their way to work. Deposits stay out of the sum, because they come back. */
export function HomeCheck() {
  const c = useCheckTexts()
  const id = useId()
  const [homes, setHomes] = useState([empty, empty])
  const [days, setDays] = useState(20)
  const set = (place: number, change: Partial<HomeDraft>) =>
    setHomes(homes.map((home, index) => (index === place ? { ...home, ...change } : home)))
  const nameOf = (place: number) => c("homeName", { number: place + 1 })
  const full = homes.flatMap(({ rent, trip }) =>
    rent !== null && trip !== null ? [{ rent, trip }] : []
  )
  const isReady = full.length === 2
  const costs = full.map((home) => homeCost(home, days))
  const gap = isReady ? toRupees(toPaise(costs[0]) - toPaise(costs[1])) : 0
  const flip = isReady ? homeFlip(full[0], full[1]) : null
  const [first, second] = homes.map(({ deposit }) => deposit)

  return (
    <MoneyCheck
      name="home"
      title="homeTitle"
      text="homeText"
      onExample={() => {
        setHomes([
          { rent: 9000, trip: 120, deposit: null },
          { rent: 10_000, trip: 40, deposit: null },
        ])
        setDays(12)
      }}
    >
      {homes.map((home, place) => (
        <fieldset
          key={place}
          className="grid w-full grid-cols-1 gap-4 rounded-xl border p-4 sm:grid-cols-3"
        >
          <legend className="px-1 font-semibold">{nameOf(place)}</legend>
          <AmountField
            label={c("homeRent")}
            value={home.rent}
            onChange={(rent) => set(place, { rent })}
          />
          <AmountField
            label={c("homeTrip")}
            value={home.trip}
            onChange={(trip) => set(place, { trip })}
          />
          <AmountField
            label={c("homeDeposit")}
            value={home.deposit}
            onChange={(deposit) => set(place, { deposit })}
          />
        </fieldset>
      ))}
      {isReady && (
        <>
          <div className="flex w-full flex-col gap-2">
            <Label htmlFor={id}>{c("homeDays", { count: days })}</Label>
            <input
              id={id}
              type="range"
              min={0}
              max={31}
              value={days}
              onChange={(event) => setDays(Number(event.target.value))}
              className="h-8 w-full cursor-pointer accent-primary"
            />
          </div>
          <CheckResult
            title={
              gap === 0
                ? c("sameCost")
                : c("homeWins", {
                    name: nameOf(gap < 0 ? 0 : 1),
                    amount: formatExact(Math.abs(gap)),
                  })
            }
            tone="good"
          >
            {costs.map((cost, place) => (
              <p key={place}>
                {c("homeSum", { name: nameOf(place), amount: formatExact(cost) })}{" "}
                <span className="text-sm text-muted-foreground tabular-nums">
                  ({formatExact(full[place].rent)} + {formatExact(full[place].trip)} × {days})
                </span>
              </p>
            ))}
            <p className="font-medium">
              {flip
                ? c("homeFlip", { days: flip.days, name: nameOf(flip.cheaper - 1) })
                : c("homeNoFlip")}
            </p>
            {first !== null && second !== null && (
              <p className="text-sm">
                {c("homeUpfront", { first: formatExact(first), second: formatExact(second) })}
              </p>
            )}
          </CheckResult>
        </>
      )}
    </MoneyCheck>
  )
}
