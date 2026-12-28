import { useState, type ReactElement } from "react"
import { RiArrowRightLine } from "@remixicon/react"
import { useNavigate } from "react-router"
import { toast } from "sonner"

import { PillButton } from "@/components/pill-button"
import { SpeakOrType } from "@/components/speak-or-type"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { useLanguage, type TextKey } from "@/hooks/use-language"
import { useLevels } from "@/hooks/use-levels"
import { toolsApi } from "@/lib/api/tools-api"
import { placeFor } from "@/lib/ask-places"
import { toolErrorKey } from "@/lib/tool-error"
import { paths } from "@/routes/paths"
import type { Directions } from "@/types/tools"

const examples: TextKey[] = ["askEx1", "askEx2", "askEx3"]

export interface AskPaisaProps {
  /** The button that opens it */
  trigger: ReactElement
}

/** Say what you need, and it offers to open the right place. It never opens anything by itself. */
export function AskPaisa({ trigger }: AskPaisaProps) {
  const { t, language } = useLanguage()
  const navigate = useNavigate()
  const levels = useLevels()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [answer, setAnswer] = useState<Directions | null>(null)

  const ask = async (wish: string | Blob) => {
    setBusy(true)
    setAnswer(null)
    try {
      setAnswer(await toolsApi.ask(wish, language))
    } catch (error) {
      toast.error(t(toolErrorKey(error, "notHeard")))
    } finally {
      setBusy(false)
    }
  }

  const place = answer && placeFor(answer.action)
  const level =
    answer?.character && Array.isArray(levels)
      ? levels.find(({ id }) => id === answer.character)
      : undefined
  const go = () => {
    if (!answer || !place) return
    setOpen(false)
    void navigate(level ? paths.briefing(level.id) : place.to, {
      state: place.takesWords ? { words: answer.said } : undefined,
    })
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (next) setAnswer(null)
      }}
    >
      <DialogTrigger render={trigger} />
      <DialogContent className="max-h-[calc(100svh-2rem)] gap-4 overflow-y-auto p-5 sm:max-w-md">
        <DialogTitle className="heading text-3xl">{t("askTitle")}</DialogTitle>
        <DialogDescription className="text-base leading-relaxed">{t("askText")}</DialogDescription>
        <SpeakOrType
 handsFree
          label={t("askTitle")}
          hideLabel
          placeholder={t("askPlaceholder")}
          submitText={t("askGo")}
          busyText={busy ? t("askBusy") : null}
          maxLength={600}
          onSend={(wish) => void ask(wish)}
        />
        {!answer && !busy && (
          <div className="flex flex-col gap-1.5">
            <p className="text-muted-foreground">{t("askTry")}</p>
            {examples.map((example) => (
              <button
                key={example}
                type="button"
                onClick={() => void ask(t(example))}
                className="rounded-lg border px-3 py-2 text-start text-base transition-colors outline-none hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {t(example)}
              </button>
            ))}
          </div>
        )}
        {answer && (
          <div role="status" className="flex animate-rise-in flex-col gap-3 rounded-lg bg-secondary p-4">
            <p className="break-words text-muted-foreground">
              {t("askHeard")}: “{answer.said}”
            </p>
            {place ? (
              <PillButton
                autoFocus
                className="h-auto min-h-12 py-2 whitespace-normal"
                onClick={go}
              >
                {t("askOpen", { place: level?.name ?? t(place.name) })} <RiArrowRightLine />
              </PillButton>
            ) : (
              <p className="text-base leading-relaxed">{t("askNone")}</p>
            )}
          </div>
        )}
        <p className="text-sm leading-relaxed text-muted-foreground">{t("askPrivacy")}</p>
      </DialogContent>
    </Dialog>
  )
}
