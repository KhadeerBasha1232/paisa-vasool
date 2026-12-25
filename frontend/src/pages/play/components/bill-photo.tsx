import { useState } from "react"
import { toast } from "sonner"

import { PhotoButton } from "@/components/photo-button"
import { useLanguage } from "@/hooks/use-language"
import { toolsApi } from "@/lib/api/tools-api"
import { formatRupees } from "@/lib/format-rupees"
import { toSmallJpeg } from "@/lib/photo"
import { toolErrorKey } from "@/lib/tool-error"
import type { Bill } from "@/types/tools"

export interface BillPhotoProps {
  onRead: (bill: Bill) => void
}

/** Reads the total from a photo, so the player rehearses with their real bill. */
export function BillPhoto({ onRead }: BillPhotoProps) {
  const { t } = useLanguage()
  const [busy, setBusy] = useState(false)

  const read = async (photo: File) => {
    setBusy(true)
    try {
      const picture = await toSmallJpeg(photo).catch(() => null)
      if (!picture) {
        toast.error(t("photoFailed"))
        return
      }
      const bill = await toolsApi.readBill(picture)
      onRead(bill)
      toast.success(t("billFound", { amount: formatRupees(bill.amount) }))
    } catch (error) {
      toast.error(t(toolErrorKey(error, "billNotFound")))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col items-start gap-2 rounded-lg bg-secondary p-4">
      <PhotoButton
        label={busy ? t("billReading") : t("billPhoto")}
        busy={busy}
        onPhoto={(photo) => void read(photo)}
        className="h-10 text-sm"
      />
      <p className="text-sm leading-relaxed text-muted-foreground">{t("billPrivacy")}</p>
    </div>
  )
}
