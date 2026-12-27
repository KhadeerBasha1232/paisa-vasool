import { RiAddLine, RiCloseLine } from "@remixicon/react"

import { ChoiceRow } from "@/components/choice-row"
import { ExactInput } from "@/components/exact-input"
import { Input } from "@/components/ui/input"
import { useLanguage } from "@/hooks/use-language"
import type { Change, Decision } from "@/lib/evidence"
import { newId } from "@/lib/new-id"

export interface ChangeListProps {
  changes: Change[]
  onChange: (changes: Change[]) => void
}

/** Every extra amount with the words it came from. Nothing is chosen in advance. */
export function ChangeList({ changes, onChange }: ChangeListProps) {
  const { t } = useLanguage()
  const options: { value: Decision; text: string }[] = [
    { value: "agreed", text: t("evYes") },
    { value: "refused", text: t("evNo") },
    { value: "unsure", text: t("notSure") },
  ]
  const edit = (id: string, part: Partial<Change>) =>
    onChange(changes.map((one) => (one.id === id ? { ...one, ...part } : one)))

  return (
    <>
      <ul className="flex w-full flex-col gap-3">
        {changes.map((change) => (
          <li key={change.id} className="flex flex-col gap-3 rounded-xl border p-3.5">
            {change.claim && (
              <p className="border-s-2 border-saffron ps-3 leading-relaxed wrap-anywhere">
                “{change.claim.quote}”
              </p>
            )}
            <div className="flex items-center gap-2">
              <Input
                aria-label={t("rowName")}
                placeholder={t("rowName")}
                value={change.item}
                maxLength={80}
                autoComplete="off"
                className="h-11 min-w-0 flex-1 text-base"
                onChange={(event) => edit(change.id, { item: event.target.value })}
              />
              <ExactInput
                label={`${change.item} · ${t("rowAmount")}`}
                value={change.amount}
                className="w-28 shrink-0"
                onChange={(amount) => edit(change.id, { amount })}
              />
              <button
                type="button"
                aria-label={`${t("remove")} ${change.item}`}
                onClick={() => onChange(changes.filter(({ id }) => id !== change.id))}
                className="grid size-9 shrink-0 place-items-center rounded-full transition-colors outline-none hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <RiCloseLine className="size-5" />
              </button>
            </div>
            <ChoiceRow
              label={t("evDid")}
              options={options}
              value={change.decision}
              onChange={(decision) => edit(change.id, { decision })}
            />
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() =>
          onChange([
            ...changes,
            { id: newId(), item: "", amount: null, decision: null, claim: null },
          ])
        }
        className="flex w-fit items-center gap-1.5 rounded-sm py-1 font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <RiAddLine className="size-5 text-saffron" /> {t("evAdd")}
      </button>
    </>
  )
}
