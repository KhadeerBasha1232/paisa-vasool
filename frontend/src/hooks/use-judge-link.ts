import { useEffect } from "react"
import { toast } from "sonner"

import { useLanguage } from "@/hooks/use-language"
import { ApiError } from "@/lib/api/api-error"
import { authApi } from "@/lib/api/auth-api"
import { errorKey } from "@/lib/error-key"

/** Turns on judge access when the address has ?judge=CODE, and takes the code out of sight. */
export function useJudgeLink() {
  const { t } = useLanguage()

  useEffect(() => {
    const address = new URL(window.location.href)
    const code = address.searchParams.get("judge")
    if (!code) return
    address.searchParams.delete("judge")
    window.history.replaceState(window.history.state, "", address)
    authApi
      .openAsJudge(code)
      .then(() => toast.success(t("judgeWelcome"), { duration: 8000 }))
      .catch((error: unknown) => {
        const wrong = error instanceof ApiError && error.status === 404
        toast.error(t(wrong ? "judgeInvalid" : errorKey(error)))
      })
  }, [t])
}
