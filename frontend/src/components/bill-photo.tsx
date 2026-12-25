import { useEffect, useState } from "react"
import { RiBillLine } from "@remixicon/react"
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
  const [preview, setPreview] = useState<string | null>(null)

  useEffect(() => {
    if (preview) return () => URL.revokeObjectURL(preview)
  }, [preview])

  const read = async (photo: File) => {
    setBusy(true)
    try {
      const picture = await toSmallJpeg(photo).catch(() => null)
      if (!picture) {
        toast.error(t("photoFailed"))
        return
      }
      setPreview(URL.createObjectURL(picture))
      const bill = await toolsApi.readBill(picture)
      onRead(bill)
      toast.success(t("billFound", { amount: formatRupees(bill.amount) }))
    } catch (error) {
      setPreview(null)
      toast.error(t(toolErrorKey(error, "billNotFound")))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-dashed border-primary/25 bg-secondary/40 p-4">
      <div className="flex items-center gap-4">
        <span className="relative grid h-20 w-15 shrink-0 place-items-center overflow-hidden rounded-lg border bg-card">
          {preview ? (
            <img src={preview} alt="" className="size-full object-cover" />
          ) : (
            <RiBillLine className="size-8 text-saffron" />
          )}
          {busy && (
            <span className="absolute inset-0 animate-scan border-b-2 border-saffron bg-linear-to-b from-transparent to-saffron/30" />
          )}
        </span>
        <PhotoButton
          label={busy ? t("billReading") : t("billPhoto")}
          busy={busy}
          onPhoto={(photo) => void read(photo)}
          className="h-auto min-h-11 max-w-full min-w-0 shrink py-2 text-sm whitespace-normal"
        />
      </div>
      <p className="text-sm leading-relaxed text-muted-foreground">{t("billPrivacy")}</p>
    </div>
  )
}
