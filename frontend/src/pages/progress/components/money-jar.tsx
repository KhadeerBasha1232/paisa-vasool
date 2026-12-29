import { useState } from "react"
import type { FormEvent } from "react"
import { RiAddLine, RiPencilLine } from "@remixicon/react"
import { toast } from "sonner"

import { PillButton } from "@/components/pill-button"
import { ExactInput } from "@/components/exact-input"
import { RupeeInput } from "@/components/rupee-input"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useCountUp } from "@/hooks/use-count-up"
import { useLanguage } from "@/hooks/use-language"
import { useProgress } from "@/hooks/use-progress"
import { audioPlayer } from "@/lib/audio-player"
import { deviceProgress } from "@/lib/device-progress"
import { formatExact, formatRupees } from "@/lib/format-rupees"
import { newId } from "@/lib/new-id"
import { outcomes } from "@/lib/outcomes"
import { toPaise } from "@/lib/paise"
import { JarPicture } from "@/pages/progress/components/jar-picture"

const MAX_NAME_LENGTH = 40

/** A real savings goal, filled with money the player saved by speaking up. Kept on this device. */
export function MoneyJar() {
  const { t } = useLanguage()
  const { goal, real } = useProgress()
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(goal?.name ?? "")
  const [amount, setAmount] = useState(goal?.amount ?? null)
  const [added, setAdded] = useState<number | null>(null)
  const shown = useCountUp(real)

  const saveGoal = (event: FormEvent) => {
    event.preventDefault()
    if (!name.trim() || !amount) return
    deviceProgress.setGoal({ name: name.trim(), amount })
    setEditing(false)
  }
  const add = (event: FormEvent) => {
    event.preventDefault()
    if (!added) return
    audioPlayer.unlock()
    audioPlayer.coins()
    const entry = {
      id: `added:${newId()}`,
      label: "",
      evidence: "self",
      paise: toPaise(added),
    } as const
    if (!outcomes.put(entry)) toast.warning(t("storageFailed"))
    setAdded(null)
  }

  return (
    <section className="grid items-center gap-8 rounded-xl border bg-card p-5 sm:grid-cols-[14rem_1fr] sm:p-8">
      <JarPicture fill={goal ? real / goal.amount : 0} className="mx-auto w-44 sm:w-full" />
      {goal && !editing ? (
        <div className="flex min-w-0 flex-col gap-5">
          <div>
            <p className="flex items-center gap-2 text-lg font-medium">
              <span className="min-w-0 truncate">{goal.name}</span>
              <button
                type="button"
                aria-label={t("jarChange")}
                title={t("jarChange")}
                onClick={() => setEditing(true)}
                className="grid size-9 shrink-0 place-items-center rounded-full transition-colors outline-none hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <RiPencilLine className="size-4.5" />
              </button>
            </p>
            <p className="heading text-5xl tabular-nums">
              {formatExact(shown === Math.round(real) ? real : shown)}
            </p>
            <p className="mt-1 text-muted-foreground">
              {real >= goal.amount
                ? t("jarFull")
                : t("jarOf", { amount: formatRupees(goal.amount) })}
            </p>
          </div>
          <form onSubmit={add} className="flex flex-col gap-2">
            <Label htmlFor="jar-add">{t("jarAdd")}</Label>
            <div className="flex gap-2">
              <div className="min-w-0 flex-1">
                <ExactInput id="jar-add" value={added} onChange={setAdded} />
              </div>
              <PillButton type="submit" className="min-h-11 shrink-0 px-5" disabled={!added}>
                <RiAddLine /> {t("add")}
              </PillButton>
            </div>
          </form>
        </div>
      ) : (
        <form onSubmit={saveGoal} className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="jar-name">{t("jarGoal")}</Label>
            <Input
              id="jar-name"
              value={name}
              maxLength={MAX_NAME_LENGTH}
              placeholder={t("jarExample")}
              autoComplete="off"
              className="h-11 text-base"
              onChange={(event) => setName(event.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="jar-amount">{t("jarAmount")}</Label>
            <RupeeInput id="jar-amount" value={amount} onChange={setAmount} />
          </div>
          <PillButton type="submit" disabled={!name.trim() || !amount}>
            {t("jarSet")}
          </PillButton>
        </form>
      )}
    </section>
  )
}
