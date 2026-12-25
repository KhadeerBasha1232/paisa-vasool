import { toast } from "sonner"

import { useLanguage } from "@/hooks/use-language"

/** Copies text and says whether it worked. */
export function useCopy() {
  const { t } = useLanguage()
  return async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      toast.success(t("copied"))
    } catch {
      toast.error(t("toolFailed"))
    }
  }
}
