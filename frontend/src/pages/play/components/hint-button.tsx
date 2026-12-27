import { RiLightbulbFlashLine } from "@remixicon/react"

import { useLanguage } from "@/hooks/use-language"
import { HINT_COST } from "@/lib/scoring"

export interface HintButtonProps {
  disabled: boolean
  onAsk: () => void
}

/** Offers help when the player is stuck, for a small part of the score. */
export function HintButton({ disabled, onAsk }: HintButtonProps) {
  const { t } = useLanguage()
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onAsk}
      className="flex items-center gap-1.5 rounded-full py-1 text-sm text-muted-foreground transition outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-95 disabled:opacity-50"
    >
      <RiLightbulbFlashLine className="size-4 text-saffron" />
      {t("coachMe")} (−{HINT_COST}%)
    </button>
  )
}
