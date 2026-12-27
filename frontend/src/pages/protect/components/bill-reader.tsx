import { useState } from "react"
import { RiKeyboardLine } from "@remixicon/react"
import { toast } from "sonner"

import { PhotoButton } from "@/components/photo-button"
import { PillButton } from "@/components/pill-button"
import { useLanguage, type TextKey } from "@/hooks/use-language"
import { toolsApi } from "@/lib/api/tools-api"
import { newId } from "@/lib/new-id"
import { toSmallJpeg } from "@/lib/photo"
import { toolErrorKey } from "@/lib/tool-error"
import { RedactPhoto } from "@/pages/protect/components/redact-photo"
import type { CheckedBill } from "@/types/tools"

const button = "h-auto min-h-12 py-2"

/** An empty bill to fill in by hand. It works while the server sleeps. */
const blankBill = (): CheckedBill => ({
  seller: "",
  items: [],
  charges: [],
  discount: 0,
  total: null,
  findings: [],
  rows: [
    {
      id: newId(),
      kind: "item",
      name: "",
      amount: null,
      quantity: null,
      rate: null,
      percent: null,
      box: null,
      page: 1,
      sure: true,
    },
  ],
})

export interface BillReaderProps {
  /** The button's text before anything was read */
  label?: TextKey
  hasBill: boolean
  /** How the photo is read, as a bill unless told otherwise */
  read?: (picture: Blob) => Promise<CheckedBill>
  /** `picture` is the covered photo, or null for a bill that was typed in */
  onRead: (bill: CheckedBill, picture: Blob | null) => void
}

/** Takes a photo, lets the player cover private parts, and only then has it read. */
export function BillReader({
  label = "billCheckPhoto",
  hasBill,
  read = toolsApi.checkBill,
  onRead,
}: BillReaderProps) {
  const { t } = useLanguage()
  const [photo, setPhoto] = useState<Blob | null>(null)
  const [busy, setBusy] = useState(false)

  async function choose(file: File) {
    try {
      setPhoto(await toSmallJpeg(file))
    } catch {
      toast.error(t("photoFailed"))
    }
  }

  async function send(covered: Blob) {
    setBusy(true)
    try {
      onRead(await read(covered), covered)
      setPhoto(null)
    } catch (error) {
      // The photo stays open, so it can be sent again without covering it a second time
      toast.error(t(toolErrorKey(error, "billNoLines")))
    } finally {
      setBusy(false)
    }
  }

  if (photo && !busy) {
    return (
      <RedactPhoto photo={photo} onDone={(it) => void send(it)} onCancel={() => setPhoto(null)} />
    )
  }
  return (
    <div className="flex flex-wrap gap-3">
      <PhotoButton
        busy={busy}
        label={t(busy ? "billReading" : hasBill ? "billAgain" : label)}
        className={button}
        onPhoto={(file) => void choose(file)}
      />
      {!hasBill && !busy && (
        <PillButton tone="light" className={button} onClick={() => onRead(blankBill(), null)}>
          <RiKeyboardLine /> {t("billManual")}
        </PillButton>
      )}
    </div>
  )
}
