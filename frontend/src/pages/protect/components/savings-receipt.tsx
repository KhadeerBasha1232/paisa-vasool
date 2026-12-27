import { useRef } from "react"
import { RiDownloadLine, RiShareLine } from "@remixicon/react"
import { toast } from "sonner"
import { PillButton } from "@/components/pill-button"
import { useLanguage } from "@/hooks/use-language"
import { compareBills, type SameNames } from "@/lib/bill-comparison"
import { formatExact } from "@/lib/format-rupees"
import { receiptPicture } from "@/lib/receipt-picture"
import { downloadFile, shareText } from "@/lib/share"
import type { CheckedBill } from "@/types/tools"

function money(n: number) {
  return (n < 0 ? "−" : "") + formatExact(Math.abs(n))
}

export function SavingsReceipt({
  first,
  last,
  sample = false,
  same,
  comparable = null,
  isPending = false,
}: {
  first: CheckedBill
  last: CheckedBill
  sample?: boolean
  /** Renamed items that the player joined */
  same?: SameNames
  /** The saving for the same work, when it differs from the change in the total */
  comparable?: number | null
  /** It isn't known yet whether both bills are for the same work */
  isPending?: boolean
}) {
  const { t } = useLanguage()
  const heading = useRef<HTMLHeadingElement>(null)
  const result = compareBills(first, last, same)
  if (!result) return null
  const { before, after, saved: change, rows } = result
  const saved = comparable ?? change
  const isAdjusted = saved !== change
  const percent = before ? ((Math.abs(saved) * 100) / before).toFixed(1) : null
  const source = t(sample ? "proofSample" : "proofUploaded")
  const totals = money(before) + " → " + money(after)
  const label = t(
    isPending || saved <= 0 ? "proofChange" : comparable === null ? "totalSaved" : "likeForLike"
  )
  const amount = (saved < 0 ? "+" : "") + money(Math.abs(saved))
  const hasRate = percent !== null && Number(percent) !== 0
  const rate = hasRate ? " (" + (saved < 0 ? "+" : "") + percent + "%)" : ""

  async function draw() {
    if (!heading.current) throw new Error("Nothing to draw")
    return receiptPicture(heading.current, {
      title: t("proofTitle"),
      bills: [
        [t("proofFirst"), money(before)],
        [t("proofLast"), money(after)],
      ],
      label,
      amount,
      percent: hasRate ? (saved < 0 ? "+" : "−") + percent + "%" : "",
      source,
      isSaving: saved > 0 && !isPending,
    })
  }
  async function share() {
    try {
      const picture = await draw().catch(() => null)
      const action = await shareText(
        ["Paisa Vasool · " + t("proofTitle"), source, totals, label + " · " + amount + rate].join(
          "\n"
        ),
        picture
      )
      if (action === "copied") toast.success(t("copied"))
    } catch {
      toast.error(t("errorGeneral"))
    }
  }
  async function save() {
    try {
      const picture = await draw()
      downloadFile(picture, picture.name)
    } catch {
      toast.error(t("errorGeneral"))
    }
  }
  return (
    <section className="w-full min-w-0 animate-rise-in overflow-hidden rounded-xl border bg-card">
      <div className="bg-secondary p-4 sm:p-6" role="status">
        <p className="text-sm font-medium">{source}</p>
        <h2 ref={heading} className="my-2 heading text-2xl wrap-anywhere sm:text-3xl">
          {totals}
        </h2>
        {isAdjusted && (
          <p>
            {t("proofChange")} · {money(-change)}
          </p>
        )}
        <p className={saved > 0 && !isPending ? "font-semibold text-gain" : "font-semibold"}>
          {label} · {amount}
          {rate}
        </p>
        {isPending && <p className="mt-2 text-sm leading-relaxed">{t("scopePending")}</p>}
      </div>
      <dl className="divide-y border-y border-dashed px-4 sm:px-6">
        {rows.map(({ kind, name, before, after, delta }, index) => (
          <div key={index} className="flex flex-wrap items-center justify-between gap-2 py-3">
            <dt className="min-w-0 flex-1 basis-32 wrap-anywhere">
              {kind === "discount"
                ? t("billDiscount")
                : kind === "balance"
                  ? t("proofBalance")
                  : name || "–"}
            </dt>
            <dd className="flex flex-wrap items-center justify-end gap-x-3 gap-y-1 tabular-nums">
              <span className="text-sm text-muted-foreground">
                {money(before)} → {money(after)}
              </span>
              <strong className={delta < 0 ? "text-gain" : "font-medium"}>
                {delta > 0 ? "+" : ""}
                {money(delta)}
              </strong>
            </dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-col gap-3 p-4 sm:p-6">
        <p className="text-sm text-muted-foreground">{t("proofGrouped")}</p>
        <div className="flex flex-wrap gap-3">
          <PillButton className="h-auto min-h-12 py-2" onClick={() => void share()}>
            <RiShareLine />
            {t("share")}
          </PillButton>
          <PillButton tone="light" className="h-auto min-h-12 py-2" onClick={() => void save()}>
            <RiDownloadLine />
            {t("proofPicture")}
          </PillButton>
        </div>
      </div>
    </section>
  )
}
