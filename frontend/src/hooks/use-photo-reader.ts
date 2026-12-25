import { useState } from "react"
import { toast } from "sonner"

import { useLanguage, type TextKey } from "@/hooks/use-language"
import { toSmallJpeg } from "@/lib/photo"
import { toolErrorKey } from "@/lib/tool-error"

/** Shrinks a photo, sends it to be read and explains what went wrong if it can't be. */
export function usePhotoReader<T>(
  read: (picture: Blob) => Promise<T>,
  onRead: (result: T) => void,
  unusable: TextKey
) {
  const { t } = useLanguage()
  const [busy, setBusy] = useState(false)

  const send = async (photo: File) => {
    setBusy(true)
    try {
      const picture = await toSmallJpeg(photo).catch(() => null)
      if (picture) onRead(await read(picture))
      else toast.error(t("photoFailed"))
    } catch (error) {
      toast.error(t(toolErrorKey(error, unusable)))
    } finally {
      setBusy(false)
    }
  }
  return { busy, send: (photo: File) => void send(photo) }
}
