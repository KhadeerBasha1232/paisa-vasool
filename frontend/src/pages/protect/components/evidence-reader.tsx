import { useState } from "react"
import { toast } from "sonner"

import { PhotoButton } from "@/components/photo-button"
import { SpeakOrType } from "@/components/speak-or-type"
import { useLanguage, type TextKey } from "@/hooks/use-language"
import { caseApi } from "@/lib/api/case-api"
import { toSmallJpeg } from "@/lib/photo"
import { toolErrorKey } from "@/lib/tool-error"
import { RedactPhoto } from "@/pages/protect/components/redact-photo"
import type { Evidence } from "@/types/tools"

export interface EvidenceReaderProps {
  label: TextKey
  placeholder: TextKey
  onRead: (evidence: Evidence) => void
}

/** Takes a chat, a note or a covered screenshot. What it finds is only a suggestion. */
export function EvidenceReader({ label, placeholder, onRead }: EvidenceReaderProps) {
  const { t, language } = useLanguage()
  const [photo, setPhoto] = useState<Blob | null>(null)
  const [busy, setBusy] = useState(false)
  const [reads, setReads] = useState(0)

  async function read(proof: Parameters<typeof caseApi.readEvidence>[0]) {
    setBusy(true)
    try {
      const evidence = await caseApi.readEvidence(proof, language)
      if (evidence.claims.length === 0) toast.info(t("evNone"))
      onRead(evidence)
      setPhoto(null)
      setReads((count) => count + 1)
    } catch (error) {
      toast.error(t(toolErrorKey(error, "evNone")))
    } finally {
      setBusy(false)
    }
  }

  if (photo && !busy) {
    return (
      <RedactPhoto
        photo={photo}
        onDone={(picture) => void read({ picture })}
        onCancel={() => setPhoto(null)}
      />
    )
  }
  return (
    <SpeakOrType
      key={reads}
      label={t(label)}
      placeholder={t(placeholder)}
      submitText={t("evRead")}
      busyText={busy ? t("thinking") : null}
      onSend={(words) => {
        if (words) void read(typeof words === "string" ? { text: words } : { audio: words })
      }}
    >
      <PhotoButton
        label={t("addScreenshot")}
        busy={busy}
        className="h-11 self-start text-sm"
        onPhoto={(file) =>
          void toSmallJpeg(file).then(setPhoto, () => toast.error(t("photoFailed")))
        }
      />
      <p className="text-sm leading-relaxed text-muted-foreground">{t("writePrivacy")}</p>
    </SpeakOrType>
  )
}
