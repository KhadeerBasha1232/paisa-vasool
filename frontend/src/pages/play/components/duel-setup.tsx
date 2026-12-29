import { useState } from "react"
import type { FormEvent } from "react"
import { RiGroupLine } from "@remixicon/react"

import { PillButton } from "@/components/pill-button"
import { Input } from "@/components/ui/input"
import { useLanguage } from "@/hooks/use-language"
import type { Duel } from "@/pages/play/hooks/use-game"

export interface DuelSetupProps {
  duel: Duel | null
  onChange: (duel: Duel | null) => void
}

const MAX_NAME_LENGTH = 14

/** Pass the phone: two people play the same level one after the other. */
export function DuelSetup({ duel, onChange }: DuelSetupProps) {
  const { t } = useLanguage()
  const [editing, setEditing] = useState(false)
  const [names, setNames] = useState<[string, string]>(["", ""])
  const defaults = [t("player1"), t("player2")]

  if (duel) {
    return (
      <div className="flex animate-pop items-center gap-3 rounded-lg border border-periwinkle bg-accent p-4">
        <RiGroupLine className="size-5 shrink-0" />
        <p className="min-w-0 flex-1 font-semibold" role="status">
          {t("duelTurn", { name: duel.names[duel.results.length % 2] })}
        </p>
        <button
          type="button"
          onClick={() => onChange(null)}
          className="text-sm underline underline-offset-4"
        >
          {t("duelStop")}
        </button>
      </div>
    )
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const [first, second] = names.map((name, index) => name.trim() || defaults[index])
    onChange({ names: [first, second], results: [] })
    setEditing(false)
  }

  return (
    <form onSubmit={submit} className="rounded-lg border bg-card p-4">
      <div className="flex flex-wrap items-center gap-3">
        <RiGroupLine className="size-5 shrink-0 text-saffron" />
        <span className="min-w-24 flex-1">
          <span className="block font-medium">{t("duelTitle")}</span>
          <span className="block text-sm leading-snug text-muted-foreground">{t("duelText")}</span>
        </span>
        {!editing && (
          <PillButton
            type="button"
            tone="light"
            className="min-h-9 px-4 text-sm"
            onClick={() => setEditing(true)}
          >
            {t("duelStart")}
          </PillButton>
        )}
      </div>
      {editing && (
        <div className="mt-3 grid grid-cols-2 gap-2">
          {defaults.map((label, index) => (
            <Input
              key={label}
              value={names[index]}
              maxLength={MAX_NAME_LENGTH}
              placeholder={label}
              aria-label={label}
              autoFocus={index === 0}
              autoComplete="off"
              className="h-11"
              onChange={(event) =>
                setNames(index ? [names[0], event.target.value] : [event.target.value, names[1]])
              }
            />
          ))}
          <PillButton type="submit" className="col-span-2 min-h-11">
            {t("duelStart")}
          </PillButton>
        </div>
      )}
    </form>
  )
}
