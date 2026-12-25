import { Link } from "react-router"

import { useAuth } from "@/hooks/use-auth"
import { useLanguage } from "@/hooks/use-language"
import { cn } from "@/lib/utils"
import { paths } from "@/routes/paths"
import type { CallLimits } from "@/types/limits"

export interface CallsLeftProps {
  limits: CallLimits
  className?: string
}

export function CallsLeft({ limits, className }: CallsLeftProps) {
  const { t } = useLanguage()
  const { account } = useAuth()
  return (
    <p className={cn("text-sm font-medium", className)} role="status">
      {limits.calls_left === 0 && account
        ? t("memberLimit")
        : t("callsLeft", { count: limits.calls_left })}
      {!account && !limits.judge && (
        <>
          {" · "}
          <Link to={paths.signup} className="underline underline-offset-4">
            {t("guestMore", { count: limits.member_calls })}
          </Link>
        </>
      )}
    </p>
  )
}
