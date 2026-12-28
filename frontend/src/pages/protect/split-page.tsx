import { useState } from "react"
import { RiAddLine, RiCheckLine, RiCloseLine, RiWhatsappLine } from "@remixicon/react"
import { toast } from "sonner"

import { ChoiceRow } from "@/components/choice-row"
import { ExactInput } from "@/components/exact-input"
import { PillButton } from "@/components/pill-button"
import { PillLink } from "@/components/pill-link"
import { ToolCard } from "@/components/tool-card"
import { ToolPage } from "@/components/tool-page"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useLanguage } from "@/hooks/use-language"
import { formatExact } from "@/lib/format-rupees"
import { newId } from "@/lib/new-id"
import { toPaise, toRupees } from "@/lib/paise"
import { dayFromNow, promises } from "@/lib/promises"
import { whatsAppLink } from "@/lib/share"
import { equalShares } from "@/lib/split-bill"
import { DishShares } from "@/pages/protect/components/checks/dish-shares"
import { paths } from "@/routes/paths"

const MAX_PEOPLE = 11
interface Person {
  id: string
  name: string
  own: number | null
}
const person = (): Person => ({ id: newId(), name: "", own: null })

/** The player paid for everyone. Each share becomes a promise only when they say so. */
export default function SplitPage() {
  const { t } = useLanguage()
  const [what, setWhat] = useState("")
  const [total, setTotal] = useState<number | null>(null)
  const [people, setPeople] = useState<Person[]>(() => [person()])
  const [way, setWay] = useState<"equal" | "own">("equal")
  const [saved, setSaved] = useState(false)
  const change = (action: () => void) => {
    setSaved(false)
    action()
  }
  const set = (id: string, next: Partial<Person>) =>
    change(() => setPeople((all) => all.map((one) => (one.id === id ? { ...one, ...next } : one))))

  // The player is one of the people, and takes the first share
  const equal = total ? equalShares(toPaise(total), people.length + 1) : []
  const shareOf = (index: number) =>
    way === "equal" ? toRupees(equal[index + 1] ?? 0) : (people[index].own ?? 0)
  const asked = people.reduce((sum, _, index) => sum + toPaise(shareOf(index)), 0)
  const mine = total ? toRupees(toPaise(total) - asked) : 0
  const ready =
    Boolean(what.trim() && total) &&
    mine >= 0 &&
    people.every(({ name }, index) => name.trim() && shareOf(index) > 0)
  const message = (index: number) =>
    t("splitMessage", {
      name: people[index].name.trim(),
      what: what.trim(),
      amount: formatExact(shareOf(index)),
    })

  const save = () => {
    const kept = people
      .map(({ name }, index) =>
        promises.add({
          name: name.trim(),
          amount: shareOf(index),
          due: dayFromNow(7),
          direction: "in",
          next: null,
        })
      )
      .every(Boolean)
    if (!kept) toast.warning(t("storageFailed"))
    setSaved(true)
  }

  return (
    <ToolPage>
      <ToolCard character="friend" mood="happy" title={t("splitTitle")} text={t("splitText")}>
        <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor="split-what">{t("rowName")}</Label>
            <Input
              id="split-what"
              value={what}
              maxLength={40}
              autoComplete="off"
              placeholder={t("splitExample")}
              className="h-11 text-base"
              onChange={(event) => change(() => setWhat(event.target.value))}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="split-total">{t("splitPaid")}</Label>
            <ExactInput
              id="split-total"
              value={total}
              onChange={(value) => change(() => setTotal(value))}
            />
          </div>
        </div>
        <ChoiceRow
          label={t("splitHow")}
          options={[
            { value: "equal", text: t("splitEqual") },
            { value: "own", text: t("splitOwn") },
          ]}
          value={way}
          onChange={(value) => change(() => setWay(value))}
        />
        <ul className="flex w-full flex-col gap-3">
          <li className="flex items-center justify-between gap-3 rounded-xl bg-secondary/60 p-4 font-medium">
            <span>{t("you")}</span>
            <span className="tabular-nums">{formatExact(Math.max(0, mine))}</span>
          </li>
          {people.map((one, index) => (
            <li key={one.id} className="flex flex-wrap items-center gap-2 rounded-xl border p-3">
              <Input
                aria-label={t("splitName")}
                placeholder={t("splitName")}
                value={one.name}
                maxLength={30}
                autoComplete="off"
                className="h-11 min-w-32 flex-1 text-base"
                onChange={(event) => set(one.id, { name: event.target.value })}
              />
              {way === "own" ? (
                <ExactInput
                  label={t("rowAmount")}
                  value={one.own}
                  onChange={(own) => set(one.id, { own })}
                  className="w-32"
                />
              ) : (
                <span className="min-w-20 text-end font-medium tabular-nums">
                  {formatExact(shareOf(index))}
                </span>
              )}
              {people.length > 1 && (
                <button
                  type="button"
                  aria-label={`${t("remove")} ${one.name}`}
                  onClick={() => change(() => setPeople(people.filter(({ id }) => id !== one.id)))}
                  className="grid size-9 shrink-0 place-items-center rounded-full outline-none hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <RiCloseLine className="size-5" />
                </button>
              )}
              {ready && (
                <a
                  href={whatsAppLink(message(index))}
                  target="_blank"
                  rel="noreferrer"
                  className="flex w-full items-center gap-1.5 rounded-sm py-1 text-sm font-medium underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <RiWhatsappLine className="size-4.5" /> {t("sendWhatsApp")}
                </a>
              )}
            </li>
          ))}
        </ul>
        {mine < 0 && (
          <p role="alert" className="font-medium text-destructive">
            {t("splitOver", { amount: formatExact(-mine) })}
          </p>
        )}
        {people.length < MAX_PEOPLE && (
          <PillButton tone="light" onClick={() => change(() => setPeople([...people, person()]))}>
            <RiAddLine /> {t("splitAdd")}
          </PillButton>
        )}
        <div className="flex flex-wrap gap-3">
          <PillButton disabled={!ready || saved} onClick={save}>
            {saved && <RiCheckLine />} {t("splitSave")}
          </PillButton>
          {saved && (
            <PillLink to={paths.promises} tone="light">
              {t("promisesTitle")}
            </PillLink>
          )}
        </div>
      </ToolCard>
      <DishShares
        onUse={(bill, others) =>
          change(() => {
            setTotal(bill)
            setWay("own")
            setPeople(others.length ? others.map((one) => ({ id: newId(), ...one })) : [person()])
            window.scrollTo({ top: 0, behavior: "smooth" })
          })
        }
      />
    </ToolPage>
  )
}
