import { useState } from "react"
import { RiAddLine, RiCloseLine } from "@remixicon/react"
import { toast } from "sonner"

import { PillButton } from "@/components/pill-button"
import { RupeeInput } from "@/components/rupee-input"
import { SpeakOrType } from "@/components/speak-or-type"
import { ToolCard } from "@/components/tool-card"
import { ToolPage } from "@/components/tool-page"
import { Input } from "@/components/ui/input"
import { useLanguage } from "@/hooks/use-language"
import { useSaidWords } from "@/hooks/use-said-words"
import { toolsApi } from "@/lib/api/tools-api"
import { newId } from "@/lib/new-id"
import { spending, spentKinds } from "@/lib/spending"
import { toolErrorKey } from "@/lib/tool-error"
import { LastPrice } from "@/pages/protect/components/last-price"
import { spentNames } from "@/pages/protect/lib/spent-names"
import { SpentMonth } from "@/pages/protect/components/spent-month"
import type { SpentKind } from "@/types/tools"

interface Row {
  id: string
  name: string
  amount: number | null
  kind: SpentKind
}

/** Say what you bought, check it, and see where the month goes. */
export default function SpentPage() {
  const { t, language } = useLanguage()
  const words = useSaidWords()
  const [rows, setRows] = useState<Row[]>([])
  const [busy, setBusy] = useState(false)
  const [reads, setReads] = useState(0)
  const set = (id: string, change: Partial<Row>) =>
    setRows((all) => all.map((row) => (row.id === id ? { ...row, ...change } : row)))
  const ready = rows.filter((row) => row.name.trim() && row.amount)

  async function read(said: string | Blob) {
    if (!said) return
    setBusy(true)
    try {
      const { items } = await toolsApi.readSpending(said, language)
      setRows((all) => [...all, ...items.map((item) => ({ ...item, id: newId() }))])
      setReads((count) => count + 1)
    } catch (error) {
      toast.error(t(toolErrorKey(error, "emiNotFound")))
    } finally {
      setBusy(false)
    }
  }
  const save = () => {
    const kept = spending.add(
      ready.map(({ name, amount, kind }) => ({ name: name.trim(), amount: amount!, kind }))
    )
    if (!kept) toast.warning(t("storageFailed"))
    setRows([])
  }

  return (
    <ToolPage>
      <ToolCard
        character="care"
        mood="warm"
        title={t("spentTitle")}
        text={t("spentText")}
        privacy={t("spentPrivacy")}
      >
        <SpeakOrType
          key={reads}
          label={t("spentSay")}
          placeholder={t("spentExample")}
          initial={reads === 0 ? words : ""}
          submitText={t("evRead")}
          busyText={busy ? t("caseReading") : null}
          maxLength={600}
          onSend={(said) => void read(said)}
        />
        {rows.length > 0 && (
          <div className="flex w-full flex-col gap-3 border-t pt-4">
            <p className="font-semibold">{t("spentCheck")}</p>
            {rows.map((row) => (
              <div key={row.id} className="grid grid-cols-[1fr_auto] gap-2 rounded-xl border p-3 sm:grid-cols-[1fr_8rem_9rem_auto]">
                <Input
                  aria-label={t("rowName")}
                  value={row.name}
                  maxLength={40}
                  className="h-11 text-base"
                  onChange={(event) => set(row.id, { name: event.target.value })}
                />
                <button
                  type="button"
                  aria-label={`${t("remove")} ${row.name}`}
                  onClick={() => setRows(rows.filter((one) => one !== row))}
                  className="grid size-11 place-items-center rounded-full outline-none hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/50 sm:order-last"
                >
                  <RiCloseLine className="size-5" />
                </button>
                <div className="max-sm:col-span-2">
                  <label htmlFor={`spent-${row.id}`} className="sr-only">
                    {t("rowAmount")}
                  </label>
                  <RupeeInput
                    id={`spent-${row.id}`}
                    value={row.amount}
                    onChange={(amount) => set(row.id, { amount })}
                  />
                </div>
                <select
                  aria-label={t("spentKind")}
                  value={row.kind}
                  onChange={(event) => set(row.id, { kind: event.target.value as SpentKind })}
                  className="h-11 min-w-0 cursor-pointer rounded-lg border bg-background px-3 text-base outline-none focus-visible:ring-3 focus-visible:ring-ring/50 max-sm:col-span-2"
                >
                  {spentKinds.map((kind) => (
                    <option key={kind} value={kind}>
                      {t(spentNames[kind])}
                    </option>
                  ))}
                </select>
              </div>
            ))}
            <PillButton className="self-start" disabled={ready.length !== rows.length} onClick={save}>
              {t("spentSave")}
            </PillButton>
          </div>
        )}
        <PillButton
          tone="light"
          onClick={() =>
            setRows([...rows, { id: newId(), name: "", amount: null, kind: "food" }])
          }
        >
          <RiAddLine /> {t("spentHand")}
        </PillButton>
      </ToolCard>
      <SpentMonth />
      <LastPrice />
    </ToolPage>
  )
}
