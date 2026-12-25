import { useState, type FormEvent } from "react"
import { RiAddLine } from "@remixicon/react"

import { PillButton } from "@/components/pill-button"
import { RupeeInput } from "@/components/rupee-input"
import { ToolCard } from "@/components/tool-card"
import { ToolPage } from "@/components/tool-page"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useLanguage } from "@/hooks/use-language"
import { dayFromNow, promises, usePromises } from "@/lib/promises"
import { PromiseCard } from "@/pages/protect/components/promise-card"

/** Who said they would pay, how much and by when. */
export default function PromisesPage() {
  const { t } = useLanguage()
  const saved = usePromises()
  const [name, setName] = useState("")
  const [amount, setAmount] = useState<number | null>(null)
  const [due, setDue] = useState(() => dayFromNow(7))

  const add = (event: FormEvent) => {
    event.preventDefault()
    if (!name.trim() || !amount || !due) return
    promises.add({ name: name.trim(), amount, due })
    setName("")
    setAmount(null)
  }

  return (
    <ToolPage>
      <ToolCard
        character="friend"
        mood="annoyed"
        title={t("promisesTitle")}
        text={t("promisesText")}
      >
        <form onSubmit={add} className="flex w-full flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="promise-name">{t("promiseWho")}</Label>
            <Input
              id="promise-name"
              value={name}
              maxLength={40}
              autoComplete="off"
              className="h-11 text-base"
              onChange={(event) => setName(event.target.value)}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="promise-amount">{t("promiseHow")}</Label>
              <RupeeInput id="promise-amount" value={amount} onChange={setAmount} />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="promise-due">{t("promiseWhen")}</Label>
              <Input
                id="promise-due"
                type="date"
                value={due}
                className="h-11 text-base"
                onChange={(event) => setDue(event.target.value)}
              />
            </div>
          </div>
          <PillButton type="submit" disabled={!name.trim() || !amount || !due}>
            <RiAddLine /> {t("promiseAdd")}
          </PillButton>
        </form>
      </ToolCard>
      {saved.length === 0 ? (
        <p className="text-center text-muted-foreground">{t("promiseNone")}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {saved.map((promise) => (
            <PromiseCard key={promise.id} promise={promise} />
          ))}
        </ul>
      )}
    </ToolPage>
  )
}
