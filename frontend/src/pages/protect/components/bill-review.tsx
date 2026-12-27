import { useEffect, useMemo, useRef, useState } from "react"
import { RiAddLine, RiCloseLine, RiErrorWarningLine } from "@remixicon/react"
import { toast } from "sonner"

import { ExactInput } from "@/components/exact-input"
import { PillButton } from "@/components/pill-button"
import { SpeakOrType } from "@/components/speak-or-type"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useLanguage, type TextKey } from "@/hooks/use-language"
import { toolsApi } from "@/lib/api/tools-api"
import { addedUp, rowsOf, unexplained, withRows } from "@/lib/bill-review"
import { formatExact } from "@/lib/format-rupees"
import { newId } from "@/lib/new-id"
import { toolErrorKey } from "@/lib/tool-error"
import { cn } from "@/lib/utils"
import type { BillRow, BillWarning, CheckedBill } from "@/types/tools"

const warnings: Record<BillWarning, TextKey> = {
  partial: "billWarnPartial",
  missing_amount: "billWarnMissing",
  row_limit: "billWarnLimit",
}

const CHECK_AFTER_MS = 500

export interface BillReviewProps {
  id: string
  bill: CheckedBill
  /** The covered photo that was read */
  picture: Blob | null
  /** Rows to point at on the photo */
  marked?: string[]
  onChange: (bill: CheckedBill) => void
}

/** Every row next to the photo it came from. The player's corrections win over the reader. */
export function BillReview({ id, bill, picture, marked = [], onChange }: BillReviewProps) {
  const { t, language } = useLanguage()
  const [active, setActive] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [asked, setAsked] = useState<{ row: BillRow; to: number } | null>(null)
  const [fixed, setFixed] = useState<{ from: number; to: number } | null>(null)
  const url = useMemo(() => picture && URL.createObjectURL(picture), [picture])
  useEffect(() => () => void (url && URL.revokeObjectURL(url)), [url])

  const rows = rowsOf(bill)
  const isMarked = (row: BillRow) => (active ? row.id === active : marked.includes(row.id))
  const gap = unexplained(bill)
  const missing = rows.some(({ amount }) => amount === null)
  const problems: BillWarning[] = (bill.warnings ?? []).filter((warning) => warning !== "missing_amount")
  if (missing) problems.push("missing_amount")
  const needsPaper = gap !== 0 || problems.some((warning) => warning !== "missing_amount")

  // What the arithmetic depends on. A photo that was just read has been checked already
  const facts = JSON.stringify([rows.map((row) => [row.id, row.name, row.amount]), bill.total])
  const checked = useRef(facts)
  const latest = useRef({ bill, onChange })
  useEffect(() => {
    latest.current = { bill, onChange }
  })
  useEffect(() => {
    if (facts === checked.current) return
    let old = false
    const timer = setTimeout(async () => {
      const answer = await toolsApi.reviewBill(latest.current.bill).catch(() => null)
      // The player kept typing, so this answer is about an older version
      if (old) return
      checked.current = facts
      latest.current.onChange({ ...latest.current.bill, findings: answer?.findings ?? [] })
    }, CHECK_AFTER_MS)
    return () => {
      old = true
      clearTimeout(timer)
    }
  }, [facts])

  const edit = (next: CheckedBill) => onChange({ ...next, reviewed: false })

  function change(row: BillRow, part: Partial<BillRow>) {
    return withRows(
      bill,
      rows.map((one) => (one.id === row.id ? { ...one, sure: true, ...part } : one))
    )
  }

  async function correct(words: string | Blob) {
    if (!words) return
    setBusy(true)
    try {
      const { row, amount } = await toolsApi.correctBill(words, rows, language)
      if (row === null || amount === null || !rows[row]) toast.info(t("billFixNone"))
      else {
        setAsked({ row: rows[row], to: amount })
        setActive(rows[row].id)
      }
    } catch (error) {
      toast.error(t(toolErrorKey(error, "notHeard")))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex w-full min-w-0 flex-col gap-4">
      {url && (
        <div className="relative mx-auto w-fit max-w-full overflow-hidden rounded-lg border">
          <img src={url} alt={t("billLines")} className="max-h-[50svh] max-w-full" />
          {rows.filter(isMarked).map(
            ({ id: name, box, page }) =>
              box &&
              page === 1 && (
                <span
                  key={name}
                  aria-hidden="true"
                  className="absolute rounded-sm border-2 border-saffron bg-saffron/25"
                  style={{
                    left: `${box[0] * 100}%`,
                    top: `${box[1] * 100}%`,
                    width: `${(box[2] - box[0]) * 100}%`,
                    height: `${(box[3] - box[1]) * 100}%`,
                  }}
                />
              )
          )}
        </div>
      )}

      {problems.map((warning) => (
        <p
          key={warning}
          className="flex gap-2.5 rounded-xl border border-saffron/40 bg-[#fff6ec] p-3 text-sm leading-relaxed"
        >
          <RiErrorWarningLine className="mt-0.5 size-5 shrink-0 text-saffron" />
          <span className="min-w-0">{t(warnings[warning])}</span>
        </p>
      ))}

      <ul className="flex flex-col gap-2">
        {rows.map((row) => (
          <li
            key={row.id}
            onFocus={() => setActive(row.id)}
            className={cn(
              "rounded-xl border p-2.5 transition-colors",
              isMarked(row) && "border-saffron bg-[#fff6ec]"
            )}
          >
            <div className="flex items-center gap-2">
              <Input
                aria-label={t("rowName")}
                placeholder={t("rowName")}
                value={row.name}
                maxLength={80}
                autoComplete="off"
                className="h-11 min-w-0 flex-1 text-base"
                onChange={(event) => edit(change(row, { name: event.target.value }))}
              />
              <ExactInput
                label={`${row.name} · ${t("rowAmount")}`}
                value={row.amount}
                className="w-28 shrink-0"
                onChange={(amount) => edit(change(row, { amount }))}
              />
              <button
                type="button"
                aria-label={`${t("remove")} ${row.name}`}
                onClick={() =>
                  edit(
                    withRows(
                      bill,
                      rows.filter((one) => one.id !== row.id)
                    )
                  )
                }
                className="grid size-9 shrink-0 place-items-center rounded-full transition-colors outline-none hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <RiCloseLine className="size-5" />
              </button>
            </div>
            {!row.sure && (
              <p className="mt-1.5 text-sm font-medium text-[#b84a00]">{t("billUnsureRow")}</p>
            )}
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() =>
          onChange(
            withRows(bill, [
              ...rows,
              {
                id: newId(),
                kind: "item",
                name: "",
                amount: null,
                quantity: null,
                rate: null,
                percent: null,
                box: null,
                page: 1,
                sure: true,
              },
            ])
          )
        }
        className="flex w-fit items-center gap-1.5 rounded-sm py-1 font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <RiAddLine className="size-5 text-saffron" /> {t("billAddRow")}
      </button>

      <dl className="flex flex-col gap-2 rounded-xl bg-secondary p-4">
        {bill.discount > 0 && (
          <div className="flex justify-between gap-3">
            <dt>{t("billDiscount")}</dt>
            <dd className="tabular-nums">−{formatExact(bill.discount)}</dd>
          </div>
        )}
        <div className="flex justify-between gap-3">
          <dt>{t("billAdded")}</dt>
          <dd className="font-semibold tabular-nums">{formatExact(addedUp(bill))}</dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt>
            <Label htmlFor={`${id}-total`}>{t("billTotal")}</Label>
          </dt>
          <dd>
            <ExactInput
              id={`${id}-total`}
              value={bill.total}
              className="w-36 bg-card"
              onChange={(total) => edit({ ...bill, total })}
            />
          </dd>
        </div>
        {gap !== 0 && (
          <p className="text-sm font-medium text-[#b84a00]">
            {t("billGap", { amount: (gap < 0 ? "−" : "") + formatExact(Math.abs(gap)) })}
          </p>
        )}
      </dl>
      {fixed && (
        <p role="status" className="text-sm leading-relaxed">
          {t("billFixNote", {
            from: formatExact(fixed.from),
            to: formatExact(fixed.to),
            amount: formatExact(Math.abs(fixed.to - fixed.from)),
          })}
        </p>
      )}

      <details className="w-full rounded-xl border bg-card">
        <summary className="cursor-pointer rounded-xl p-4 font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
          {t("billSayFix")}
        </summary>
        <div className="border-t p-4">
          <SpeakOrType
            label={t("billSayFix")}
            hideLabel
            placeholder={t("billSayFixExample")}
            submitText={t("send")}
            busyText={busy ? t("thinking") : null}
            maxLength={300}
            onSend={(words) => void correct(words)}
          />
        </div>
      </details>
      {asked && (
        <div role="alertdialog" className="rounded-xl border border-saffron/40 bg-[#fff6ec] p-4">
          <p className="leading-relaxed">
            {t("billFixAsk", {
              name: asked.row.name || "–",
              from: asked.row.amount === null ? "–" : formatExact(asked.row.amount),
              to: formatExact(asked.to),
            })}
          </p>
          <div className="mt-3 flex flex-wrap gap-3">
            <PillButton
              autoFocus
              onClick={() => {
                if (asked.row.amount !== null) setFixed({ from: asked.row.amount, to: asked.to })
                edit(change(asked.row, { amount: asked.to }))
                setAsked(null)
              }}
            >
              {t("yesChange")}
            </PillButton>
            <PillButton tone="light" onClick={() => setAsked(null)}>
              {t("noKeep")}
            </PillButton>
          </div>
        </div>
      )}

      {needsPaper && !missing && (
        <label className="flex cursor-pointer items-start gap-3 font-medium">
          <input
            type="checkbox"
            checked={bill.reviewed === true}
            onChange={(event) => onChange({ ...bill, reviewed: event.target.checked })}
            className="mt-0.5 size-5 shrink-0 cursor-pointer accent-[#1e2033]"
          />
          {t("billChecked")}
        </label>
      )}
    </div>
  )
}
