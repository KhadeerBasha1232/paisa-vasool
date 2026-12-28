import { useState } from "react"

import { ExactInput } from "@/components/exact-input"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useLanguage, type TextKey } from "@/hooks/use-language"
import { formatExact } from "@/lib/format-rupees"
import { realSale, type Sale } from "@/lib/shop-price"
import { cn } from "@/lib/utils"

const nothing: Sale = {
  price: null,
  off: null,
  extra: null,
  coupon: null,
  fees: null,
  usual: null,
}

const fields: { name: keyof Sale; label: TextKey; percent?: boolean }[] = [
  { name: "price", label: "salePrice" },
  { name: "off", label: "saleOff", percent: true },
  { name: "extra", label: "saleExtra", percent: true },
  { name: "coupon", label: "saleCoupon" },
  { name: "fees", label: "saleFees" },
  { name: "usual", label: "saleUsual" },
]

/** What "50% + 20% off" comes to once every charge is counted. */
export function SaleCheck() {
  const { t } = useLanguage()
  const [sale, setSale] = useState(nothing)
  const result = realSale(sale)
  const isBetter = result?.saved !== null && result !== null && result.saved > 0

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {fields.map(({ name, label, percent }) => (
          <div key={name} className="flex flex-col justify-end gap-2">
            <Label htmlFor={`sale-${name}`} className="leading-snug">
              {t(label)}
            </Label>
            {percent ? (
              <Input
                id={`sale-${name}`}
                inputMode="numeric"
                autoComplete="off"
                value={sale[name] ?? ""}
                className="h-11 text-base tabular-nums"
                onChange={(event) => {
                  const digits = event.target.value.replace(/\D/g, "").slice(0, 3)
                  setSale({ ...sale, [name]: digits ? Math.min(100, Number(digits)) : null })
                }}
              />
            ) : (
              <ExactInput
                id={`sale-${name}`}
                value={sale[name]}
                onChange={(value) => setSale((current) => ({ ...current, [name]: value }))}
              />
            )}
          </div>
        ))}
      </div>
      {result && (
        <section role="status" className="rounded-xl bg-primary p-5 text-primary-foreground sm:p-6">
          <p className="opacity-80">{t("salePay")}</p>
          <p className="heading text-5xl tabular-nums">{formatExact(result.pay)}</p>
          <p className="mt-2 text-lg leading-relaxed">
            {result.percent > 0
              ? t("saleReal", { percent: result.percent })
              : t("saleNoneOff")}
          </p>
          {result.claimed > result.percent && result.percent > 0 && (
            <p className="leading-relaxed opacity-85">{t("saleClaim", { percent: result.claimed })}</p>
          )}
          {result.saved !== null && (
            <p
              className={cn(
                "mt-3 border-t border-white/20 pt-3 text-lg leading-relaxed",
                isBetter ? "text-[#8fe3b4]" : "text-[#ffb266]"
              )}
            >
              {result.saved > 0
                ? t("saleBetter", { amount: formatExact(result.saved) })
                : result.saved === 0
                  ? t("saleSame")
                  : t("saleWorse", { amount: formatExact(-result.saved) })}
            </p>
          )}
        </section>
      )}
    </div>
  )
}
