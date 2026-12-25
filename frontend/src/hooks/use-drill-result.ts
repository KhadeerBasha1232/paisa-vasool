import { useLanguage } from "@/hooks/use-language"
import type { DrillResult } from "@/lib/drill"

/** A drill's result as one short sentence. */
export function useDrillResult() {
  const { t } = useLanguage()
  return ({ outcome, seconds }: DrillResult) => {
    if (outcome === "paid") return t("familyPaid")
    return outcome === "stayed" ? t("familyStayed") : t("familyHungUp", { seconds })
  }
}
