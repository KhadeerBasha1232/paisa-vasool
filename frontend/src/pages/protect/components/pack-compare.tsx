import { useState } from "react"
import { RiAddLine } from "@remixicon/react"

import { ExactInput } from "@/components/exact-input"
import { PillButton } from "@/components/pill-button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useLanguage, type TextKey } from "@/hooks/use-language"
import { formatExact } from "@/lib/format-rupees"
import { comparePacks, shownPer, units, type Pack, type Unit } from "@/lib/shop-price"
import { cn } from "@/lib/utils"
import { JustEnough } from "@/pages/protect/components/checks/just-enough"

const MAX_PACKS = 4
const names: Record<Unit, TextKey> = {
  g: "unitG",
  kg: "unitKg",
  ml: "unitMl",
  l: "unitL",
  piece: "unitPiece",
}
const empty: Pack = { price: null, size: null, unit: "g" }

/** The same thing in different sizes, all shown for the same amount. */
export function PackCompare() {
  const { t } = useLanguage()
  const [packs, setPacks] = useState<Pack[]>([empty, { ...empty, unit: "kg" }])
  const rates = comparePacks(packs)
  const set = (index: number, change: Partial<Pack>) =>
    setPacks((all) => all.map((pack, place) => (place === index ? { ...pack, ...change } : pack)))
  const filled = packs.filter(({ price, size }) => price && size).length

  return (
    <div className="flex w-full flex-col gap-4">
      {packs.map((pack, index) => (
        <fieldset key={index} className="grid grid-cols-2 gap-3 rounded-xl border p-4 sm:grid-cols-3">
          <legend className="px-1 font-semibold">{t("packName", { number: index + 1 })}</legend>
          <div className="flex flex-col gap-2 max-sm:col-span-2">
            <Label htmlFor={`pack-price-${index}`}>{t("dealPrice")}</Label>
            <ExactInput
              id={`pack-price-${index}`}
              value={pack.price}
              onChange={(price) => set(index, { price })}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor={`pack-size-${index}`}>{t("packSize")}</Label>
            <Input
              id={`pack-size-${index}`}
              type="number"
              inputMode="decimal"
              min={0}
              step="any"
              value={pack.size ?? ""}
              className="h-11 text-base tabular-nums"
              onChange={(event) => set(index, { size: Number(event.target.value) || null })}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor={`pack-unit-${index}`}>{t("packUnit")}</Label>
            <select
              id={`pack-unit-${index}`}
              value={pack.unit}
              onChange={(event) => set(index, { unit: event.target.value as Unit })}
              className="h-11 w-full min-w-0 cursor-pointer rounded-lg border bg-background px-3 text-base outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {units.map((unit) => (
                <option key={unit} value={unit}>
                  {t(names[unit])}
                </option>
              ))}
            </select>
          </div>
        </fieldset>
      ))}
      {packs.length < MAX_PACKS && (
        <PillButton
          tone="light"
          className="self-start"
          onClick={() => setPacks([...packs, { ...empty, unit: packs[packs.length - 1].unit }])}
        >
          <RiAddLine /> {t("packAdd")}
        </PillButton>
      )}
      {filled >= 2 && !rates && <p role="status">{t("packMixed")}</p>}
      {rates && (
        <ol className="flex flex-col gap-2" role="status">
          {rates.map(({ index, family, rate, more }) => (
            <li
              key={index}
              className={cn(
                "flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 rounded-xl border p-4",
                more === 0 && "border-gain/40 bg-gain/5"
              )}
            >
              <span className="font-semibold">
                {t("packName", { number: index + 1 })}
                {more === 0 && <span className="ms-2 text-gain">{t("packBest")}</span>}
              </span>
              <span className="tabular-nums">
                {formatExact(Math.round(rate * 100) / 100)} /{" "}
                {family === "piece"
                  ? t("unitPiece")
                  : `${shownPer[family]} ${t(family === "g" ? "unitG" : "unitMl")}`}
              </span>
              {more > 0 && (
                <span className="w-full text-sm text-muted-foreground">
                  {t("packMore", { percent: more })}
                </span>
              )}
            </li>
          ))}
        </ol>
      )}
      <JustEnough packs={packs} onPacks={setPacks} />
    </div>
  )
}
