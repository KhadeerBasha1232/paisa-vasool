import { useEffect, useState, type FormEvent } from "react"
import { RiCloseLine, RiLoader4Line, RiSearchEyeLine, RiSparkling2Line } from "@remixicon/react"
import { toast } from "sonner"

import { PhotoButton } from "@/components/photo-button"
import { PillButton } from "@/components/pill-button"
import { ToolCard } from "@/components/tool-card"
import { Textarea } from "@/components/ui/textarea"
import { useLanguage } from "@/hooks/use-language"
import { toolsApi } from "@/lib/api/tools-api"
import { toSmallJpeg } from "@/lib/photo"
import { toolErrorKey } from "@/lib/tool-error"
import { ScamResult } from "@/pages/protect/components/scam-result"
import type { ScamCheck } from "@/types/tools"

const MAX_CHARACTERS = 2000

interface Screenshot {
  picture: Blob
  url: string
}

/** Points out the warning signs in a message, or in a screenshot of one. */
export function ScamChecker() {
  const { t } = useLanguage()
  const [text, setText] = useState("")
  const [screenshot, setScreenshot] = useState<Screenshot | null>(null)
  const [check, setCheck] = useState<ScamCheck | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (screenshot) return () => URL.revokeObjectURL(screenshot.url)
  }, [screenshot])

  const add = async (photo: File) => {
    try {
      const picture = await toSmallJpeg(photo)
      setScreenshot({ picture, url: URL.createObjectURL(picture) })
      setCheck(null)
    } catch {
      toast.error(t("photoFailed"))
    }
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setCheck(null)
    try {
      setCheck(
        await toolsApi.checkMessage(
          screenshot ? { picture: screenshot.picture } : { text: text.trim() }
        )
      )
    } catch (error) {
      toast.error(t(toolErrorKey(error, "photoFailed")))
    } finally {
      setBusy(false)
    }
  }

  return (
    <ToolCard
      id="scam-check"
      character="scam"
      mood={check?.danger === "high" ? "angry" : "warm"}
      title={t("checkTitle")}
      text={t("checkText")}
      privacy={t("checkPrivacy")}
    >
      <form onSubmit={(event) => void submit(event)} className="flex w-full flex-col gap-3">
        {screenshot ? (
          <div className="relative w-fit">
            <img
              src={screenshot.url}
              alt={t("addScreenshot")}
              className="max-h-64 rounded-lg border object-contain"
            />
            <button
              type="button"
              aria-label={t("removePhoto")}
              title={t("removePhoto")}
              onClick={() => {
                setScreenshot(null)
                setCheck(null)
              }}
              className="absolute end-2 top-2 grid size-9 place-items-center rounded-full bg-primary text-primary-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <RiCloseLine className="size-5" />
            </button>
          </div>
        ) : (
          <Textarea
            aria-label={t("checkPlaceholder")}
            placeholder={t("checkPlaceholder")}
            value={text}
            maxLength={MAX_CHARACTERS}
            onChange={(event) => {
              setText(event.target.value)
              setCheck(null)
            }}
            className="min-h-32 text-base leading-relaxed"
          />
        )}
        <div className="flex flex-wrap gap-3">
          <PillButton type="submit" disabled={busy || (!screenshot && !text.trim())}>
            {busy ? <RiLoader4Line className="animate-spin" /> : <RiSearchEyeLine />}{" "}
            {busy ? t("checking") : t("checkButton")}
          </PillButton>
          {!screenshot && (
            <PhotoButton label={t("addScreenshot")} onPhoto={(photo) => void add(photo)} />
          )}
        </div>
        {!screenshot && !text && (
          <button
            type="button"
            onClick={() => setText(t("exampleMessage"))}
            className="flex w-fit items-center gap-1.5 rounded-sm py-1 font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <RiSparkling2Line className="size-5 text-saffron" /> {t("tryExample")}
          </button>
        )}
      </form>
      {check && <ScamResult check={check} />}
    </ToolCard>
  )
}
