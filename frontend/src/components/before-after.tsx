import { RiArrowRightLine } from "@remixicon/react"

import { useLanguage } from "@/hooks/use-language"
import { useCallHistory, type PastCall } from "@/lib/call-history"
import { cn } from "@/lib/utils"

function Call({ label, call, strong }: { label: string; call: PastCall; strong?: boolean }) {
  return (
    <div className="min-w-0">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className={cn("heading text-4xl tabular-nums", strong && "text-gain")}>{call.percent}%</p>
    </div>
  )
}

/** The player's first negotiation beside the latest one. Hidden until there are two. */
export function BeforeAfter() {
  const { t } = useLanguage()
  // Scam calls are scored by hanging up, so they can't be compared with the others
  const calls = useCallHistory().filter((call) => Object.keys(call.skills).length > 0)
  if (calls.length < 2) return null
  const first = calls[0]
  const latest = calls[calls.length - 1]
  return (
    <section className="flex flex-col gap-3 rounded-xl border bg-card p-5">
      <h2 className="text-lg font-semibold">{t("beforeAfter")}</h2>
      <div className="flex items-end gap-5">
        <Call label={t("firstCall")} call={first} />
        <RiArrowRightLine className="mb-2 size-6 shrink-0 text-saffron" />
        <Call label={t("latestCall")} call={latest} strong={latest.percent > first.percent} />
      </div>
    </section>
  )
}
