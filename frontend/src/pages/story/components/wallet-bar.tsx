import { RiWallet3Line } from "@remixicon/react"

import { useCountUp } from "@/hooks/use-count-up"
import { useLanguage } from "@/hooks/use-language"
import { formatRupees } from "@/lib/format-rupees"
import { FUND } from "@/lib/story-rules"

/** What's in the wallet, and how much of the fund that fills. */
export function WalletBar({ amount }: { amount: number }) {
  const { t } = useLanguage()
  const shown = useCountUp(amount, amount)
  const percent = Math.min(100, Math.max(0, (amount / FUND) * 100))
  return (
    <section className="rounded-xl border bg-card p-5">
      <p className="flex items-center gap-2 text-muted-foreground">
        <RiWallet3Line className="size-5 text-saffron" /> {t("wallet")}
      </p>
      <p className="heading text-5xl tabular-nums" aria-label={formatRupees(amount)}>
        {formatRupees(shown)}
      </p>
      <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-secondary">
        <div
          className="h-full rounded-full bg-linear-to-r from-saffron to-periwinkle transition-[width] duration-700"
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="mt-2 flex flex-wrap justify-between gap-x-3 text-sm">
        <span className="font-medium">{t("storyFund")}</span>
        <span className="text-muted-foreground tabular-nums">
          {t("storyOf", { amount: formatRupees(Math.min(amount, FUND)), total: formatRupees(FUND) })}
        </span>
      </p>
    </section>
  )
}
