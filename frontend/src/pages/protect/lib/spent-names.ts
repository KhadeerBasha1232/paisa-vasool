import type { TextKey } from "@/hooks/use-language"
import type { SpentKind } from "@/types/tools"

export const spentNames: Record<SpentKind, TextKey> = {
  food: "spentFood",
  travel: "spentTravel",
  home: "spentHome",
  shopping: "spentShopping",
  health: "spentHealth",
  fun: "spentFun",
  other: "spentOther",
}
