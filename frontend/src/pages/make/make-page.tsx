import { useState, type FormEvent } from "react"
import { RiArrowRightLine, RiPlayFill, RiShareLine } from "@remixicon/react"
import { Navigate, useLocation, useNavigate } from "react-router"
import { toast } from "sonner"

import { PillButton } from "@/components/pill-button"
import { RolePicker } from "@/components/role-picker"
import { RupeeInput } from "@/components/rupee-input"
import { ToolCard } from "@/components/tool-card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useLanguage, type TextKey } from "@/hooks/use-language"
import {
  madeChallenge,
  madeLink,
  MAX_EXCUSE,
  MAX_EXCUSES,
  MAX_TOPIC,
  readMade,
  tempers,
  type MadeChallenge,
} from "@/lib/made-challenge"
import { shareText } from "@/lib/share"
import { cn } from "@/lib/utils"
import { paths } from "@/routes/paths"
import type { Mood, OwnRole, Temper } from "@/types/game"

const temperNames: Record<Temper, TextKey> = {
  cheerful: "temperCheerful",
  grumpy: "temperGrumpy",
  dramatic: "temperDramatic",
}
const faces: Record<Temper, Mood> = { cheerful: "happy", grumpy: "annoyed", dramatic: "hurt" }

function MakeForm() {
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [role, setRole] = useState<OwnRole>("friend")
  const [temper, setTemper] = useState<Temper>("dramatic")
  const [topic, setTopic] = useState("")
  const [offer, setOffer] = useState<number | null>(null)
  const [target, setTarget] = useState<number | null>(null)
  const [excuses, setExcuses] = useState<string[]>(() => Array(MAX_EXCUSES).fill(""))
  const [made, setMade] = useState<MadeChallenge | null>(null)
  const [failed, setFailed] = useState(false)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (offer === null || target === null) return
    // Reading the link back applies the same rules that a friend's browser will
    const draft = { role, temper, topic, offer, target, excuses }
    const checked = readMade(madeLink(draft).split("#")[1])
    setFailed(!checked)
    setMade(checked)
  }
  const share = async () => {
    if (!made) return
    try {
      const done = await shareText(t("makeShare", { link: madeLink(made) }))
      if (done === "copied") toast.success(t("copied"))
    } catch {
      toast.error(t("toolFailed"))
    }
  }

  return (
    <ToolCard
      character="own"
      mood={faces[temper]}
      title={t("makeTitle")}
      text={t("makeText")}
      privacy={t("makeRule")}
    >
      <form onSubmit={submit} onChange={() => setMade(null)} className="flex w-full flex-col gap-5">
        <RolePicker role={role} onChange={setRole} />
        <fieldset>
          <legend className="text-sm font-medium">{t("makeTemper")}</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {tempers.map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={temper === name}
                onClick={() => {
                  setTemper(name)
                  setMade(null)
                }}
                className={cn(
                  "rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  temper === name
                    ? "border-primary bg-primary text-primary-foreground"
                    : "hover:bg-secondary"
                )}
              >
                {t(temperNames[name])}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="flex flex-col gap-2">
          <Label htmlFor="make-topic">{t("makeTopic")}</Label>
          <Input
            id="make-topic"
            required
            value={topic}
            maxLength={MAX_TOPIC}
            placeholder={t("makeTopicExample")}
            autoComplete="off"
            className="h-11 text-base"
            onChange={(event) => setTopic(event.target.value)}
          />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor="make-offer">{t("makeOffer")}</Label>
            <RupeeInput id="make-offer" value={offer} onChange={setOffer} />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="make-target">{t("makeTarget")}</Label>
            <RupeeInput id="make-target" value={target} onChange={setTarget} />
          </div>
        </div>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-medium">{t("makeExcuses")}</legend>
          {excuses.map((excuse, index) => (
            <Input
              key={index}
              aria-label={`${t("makeExcuses")} ${index + 1}`}
              value={excuse}
              maxLength={MAX_EXCUSE}
              placeholder={index === 0 ? t("makeExcuseExample") : undefined}
              autoComplete="off"
              className="h-11 text-base"
              onChange={(event) =>
                setExcuses(
                  excuses.map((old, place) => (place === index ? event.target.value : old))
                )
              }
            />
          ))}
        </fieldset>
        {failed && (
          <p role="alert" className="text-sm font-medium text-destructive">
            {t("ownError")}
          </p>
        )}
        <PillButton
          type="submit"
          disabled={!topic.trim() || offer === null || target === null}
          className="min-h-13 text-lg"
        >
          {t("makeLink")} <RiArrowRightLine />
        </PillButton>
      </form>
      {made && (
        <section role="status" className="w-full animate-rise-in rounded-lg bg-secondary p-4">
          <h3 className="font-semibold">{t("makeReady")}</h3>
          <div className="mt-3 flex flex-wrap gap-3">
            <PillButton onClick={() => void share()}>
              <RiShareLine /> {t("share")}
            </PillButton>
            <PillButton
              tone="light"
              onClick={() => {
                madeChallenge.keep(made)
                void navigate(paths.madeCall)
              }}
            >
              <RiPlayFill /> {t("makeTry")}
            </PillButton>
          </div>
        </section>
      )}
    </ToolCard>
  )
}

/** Makes a character for a friend. Opening a finished link leads straight to the call. */
export default function MakePage() {
  const { t } = useLanguage()
  const { hash } = useLocation()
  const opened = hash ? readMade(hash) : null
  if (opened) {
    madeChallenge.keep(opened)
    return <Navigate to={paths.madeCall} replace />
  }
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-5 pt-4 pb-16 lg:px-8 lg:pt-10">
      {hash && (
        <p role="alert" className="rounded-xl bg-[#ffe3da] p-4 font-medium">
          {t("makeBroken")}
        </p>
      )}
      <MakeForm />
    </main>
  )
}
