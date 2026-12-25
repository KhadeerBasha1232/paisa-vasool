import { useState } from "react"
import { RiTeamLine } from "@remixicon/react"
import { toast } from "sonner"

import { PillButton } from "@/components/pill-button"
import { useLanguage } from "@/hooks/use-language"
import { toolsApi } from "@/lib/api/tools-api"
import { toolErrorKey } from "@/lib/tool-error"

/** Amounts outside this range aren't added, so the total stays believable */
const [MIN, MAX] = [10, 200_000]

/** Lets the player add one real saving to everyone's total. */
export function AddToTotal({ amount }: { amount: number }) {
  const { t } = useLanguage()
  const [state, setState] = useState<"open" | "sending" | "added">("open")
  if (amount < MIN || amount > MAX) return null
  if (state === "added") return <p role="status">{t("togetherAdded")}</p>

  const add = async () => {
    setState("sending")
    try {
      await toolsApi.addToTotal(amount)
      setState("added")
    } catch (error) {
      toast.error(t(toolErrorKey(error)))
      setState("open")
    }
  }
  return (
    <div className="flex flex-col items-start gap-1.5">
      <PillButton
        tone="light"
        className="h-auto min-h-11 py-2 whitespace-normal"
        disabled={state === "sending"}
        onClick={() => void add()}
      >
        <RiTeamLine /> {t("togetherAdd")}
      </PillButton>
      <p className="text-sm text-muted-foreground">{t("togetherNote")}</p>
    </div>
  )
}
