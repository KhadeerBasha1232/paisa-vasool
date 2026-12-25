import { LandlordAvatar } from "@/components/landlord-avatar"
import { useLanguage } from "@/hooks/use-language"
import { formatRupees } from "@/lib/format-rupees"
import { cn } from "@/lib/utils"

export interface CallPreviewProps {
  className?: string
}

/** A still picture of a call, to show what the game is at a glance. */
export function CallPreview({ className }: CallPreviewProps) {
  const { t } = useLanguage()
  return (
    <figure
      className={cn(
        "relative mx-auto w-full max-w-md rounded-xl border bg-card p-6 shadow-sm backdrop-blur",
        className
      )}
    >
      <div className="flex items-center gap-4">
        <LandlordAvatar mood="hurt" className="size-24 shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="text-sm text-muted-foreground">{t("offer")}</p>
          <p className="heading text-4xl tabular-nums">{formatRupees(26000)}</p>
          <p className="mt-1 w-fit rounded-sm bg-gain px-3 py-0.5 text-xs font-semibold whitespace-nowrap text-white">
            {t("goodMove")} +{formatRupees(6000)}
          </p>
        </div>
      </div>
      <div className="mt-5 flex flex-col gap-3 text-start leading-relaxed">
        <p className="ms-auto max-w-[85%] rounded-xl rounded-ee-sm bg-primary px-4 py-2.5 text-primary-foreground">
          {t("demoYou")}
        </p>
        <p className="me-auto max-w-[90%] rounded-xl rounded-es-sm border bg-card px-4 py-2.5">
          {t("demoHim")}
        </p>
      </div>
    </figure>
  )
}
