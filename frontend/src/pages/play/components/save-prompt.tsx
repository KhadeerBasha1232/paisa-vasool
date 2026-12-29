import { PillLink } from "@/components/pill-link"
import { useLanguage } from "@/hooks/use-language"
import { cn } from "@/lib/utils"
import { paths } from "@/routes/paths"

export interface SavePromptProps {
  className?: string
}

/** Invites a guest to keep the score they just made. */
export function SavePrompt({ className }: SavePromptProps) {
  const { t } = useLanguage()
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-3 rounded-xl border bg-card p-5 text-center",
        className
      )}
    >
      <p className="font-medium">{t("savePrompt")}</p>
      <PillLink to={paths.signup} className="min-h-11">
        {t("signup")}
      </PillLink>
    </div>
  )
}
