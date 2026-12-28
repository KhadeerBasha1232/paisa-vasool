import { useId, useState } from "react"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useCheckTexts } from "@/hooks/use-check-texts"
import { useLanguage, type TextKey } from "@/hooks/use-language"
import { formatExact } from "@/lib/format-rupees"
import { toPaise, toRupees } from "@/lib/paise"
import { justEnough } from "@/lib/shop-checks"
import { inSmallest, type Pack } from "@/lib/shop-price"
import { CheckResult } from "@/pages/protect/components/checks/check-result"
import { MoneyCheck } from "@/pages/protect/components/checks/money-check"

const smallest: Record<"g" | "ml" | "piece", TextKey> = {
  g: "unitG",
  ml: "unitMl",
  piece: "unitPiece",
}

export interface JustEnoughProps {
  /** The first two packs being compared */
  packs: Pack[]
  onPacks: (packs: Pack[]) => void
}

/** The best price for its size can still be the dearer thing to buy today. */
export function JustEnough({ packs: [first, second], onPacks }: JustEnoughProps) {
  const { t } = useLanguage()
  const c = useCheckTexts()
  const id = useId()
  const [need, setNeed] = useState<number | null>(null)
  const ready = [first, second].flatMap(({ price, size, unit }) =>
    price && size ? [{ price, ...inSmallest(size, unit) }] : []
  )
  const [a, b] = ready
  const fits = ready.length === 2 && a.family === b.family
  const best = fits && need ? justEnough(need, a, b) : null
  const unit = fits ? t(smallest[a.family]) : ""

  // Buying only the pack with the better rate
  const rated = fits ? (a.price / a.size <= b.price / b.size ? 0 : 1) : 0
  const alone = fits && need ? Math.ceil(need / ready[rated].size) * toPaise(ready[rated].price) : 0
  const extra = best ? toRupees(alone - toPaise(best.cost)) : 0

  return (
    <MoneyCheck
      name="enough"
      title="mixTitle"
      text="mixText"
      onExample={() => {
        onPacks([
          { price: 40, size: 300, unit: "g" },
          { price: 110, size: 1, unit: "kg" },
        ])
        setNeed(600)
      }}
    >
      {fits ? (
        <div className="flex flex-col gap-2">
          <Label htmlFor={id}>
            {c("mixNeed")} ({unit})
          </Label>
          <Input
            id={id}
            inputMode="numeric"
            autoComplete="off"
            value={need ?? ""}
            className="h-11 text-base tabular-nums"
            onChange={(event) => {
              const digits = event.target.value.replace(/\D/g, "").slice(0, 6)
              setNeed(digits ? Number(digits) : null)
            }}
          />
        </div>
      ) : (
        <p>{c("mixBad")}</p>
      )}
      {best && (
        <CheckResult
          title={c("mixBuy", {
            packs: best.counts
              .flatMap((count, index) =>
                count ? [c("mixPack", { count, number: index + 1 })] : []
              )
              .join(" + "),
            total: formatExact(best.cost),
          })}
          tone="good"
        >
          {best.spare > 0 && (
            <p>{c("mixLeft", { amount: `${Math.round(best.spare * 100) / 100} ${unit}` })}</p>
          )}
          {extra > 0 && <p>{c("mixRate", { number: rated + 1, amount: formatExact(extra) })}</p>}
        </CheckResult>
      )}
    </MoneyCheck>
  )
}
