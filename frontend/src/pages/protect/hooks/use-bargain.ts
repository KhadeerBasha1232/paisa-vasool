import { useState } from "react"
import { toast } from "sonner"

import { useLanguage } from "@/hooks/use-language"
import { ApiError } from "@/lib/api/api-error"
import { toolsApi } from "@/lib/api/tools-api"
import type { LanguageCode } from "@/lib/languages"
import { toolErrorKey } from "@/lib/tool-error"
import type { BargainStep } from "@/types/tools"

/** One real bargain: the secret limit, the player's last offer and the next line to say. */
export function useBargain(theirs: LanguageCode) {
  const { t, language } = useLanguage()
  const [limit, setLimit] = useState<number | null>(null)
  const [offered, setOffered] = useState<number | null>(null)
  /** The last suggested line that was said, so the next one sounds different */
  const [before, setBefore] = useState("")
  const [first, setFirst] = useState<number | null>(null)
  const [step, setStep] = useState<BargainStep | null>(null)
  const [settled, setSettled] = useState<number | null>(null)
  const [busy, setBusy] = useState(false)
  /** Their words, when no price was heard in them and the player has to type it */
  const [unclear, setUnclear] = useState<string | null>(null)

  /** Works out the next offer after the other person has spoken. */
  async function answer(theirWords: string, asked?: number) {
    if (!limit || settled) return
    setBusy(true)
    setStep(null)
    try {
      const next = await toolsApi.nextOffer(theirWords, language, theirs, { limit, offered, asked, before })
      setStep(next)
      setUnclear(null)
      setFirst((price) => price ?? next.asked)
    } catch (error) {
      if (error instanceof ApiError && error.status === 422) setUnclear(theirWords)
      else toast.error(t(toolErrorKey(error)))
    } finally {
      setBusy(false)
    }
  }

  return {
    limit,
    /** An offer made for the old limit could be above the new one */
    setLimit(next: number | null) {
      setLimit(next)
      setStep(null)
    },
    step,
    busy,
    unclear,
    first,
    settled,
    answer,
    /** The player said the suggested line */
    used() {
      if (step) setBefore(step.line)
      if (step?.move === "accept") setSettled(step.amount)
      else if (step) setOffered(step.amount)
      setStep(null)
    },
    /** The player said something else, so the suggestion no longer fits */
    skip() {
      setStep(null)
      setUnclear(null)
    },
    restart() {
      setOffered(null)
      setBefore("")
      setFirst(null)
      setStep(null)
      setSettled(null)
      setUnclear(null)
    },
  }
}
