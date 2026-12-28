import { useState, type FormEvent } from "react"
import { RiFileCopyLine, RiLoader4Line, RiSearchLine } from "@remixicon/react"
import { toast } from "sonner"

import { PhotoButton } from "@/components/photo-button"
import { PillButton } from "@/components/pill-button"
import { ToolCard } from "@/components/tool-card"
import { ToolPage } from "@/components/tool-page"
import { UnderTheHood } from "@/components/under-the-hood"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useCopy } from "@/hooks/use-copy"
import { useLanguage, type TextKey } from "@/hooks/use-language"
import { toolsApi } from "@/lib/api/tools-api"
import { toSmallJpeg } from "@/lib/photo"
import { toolErrorKey } from "@/lib/tool-error"
import { RedactPhoto } from "@/pages/protect/components/redact-photo"
import type { ClauseKind, SmallPrint } from "@/types/tools"

/** What each kind means, and what to ask. Written by us, never by a model. */
const about: Record<ClauseKind, { name: TextKey; ask: TextKey }> = {
  renews: { name: "clauseRenews", ask: "clauseRenewsAsk" },
  locked_in: { name: "clauseLocked", ask: "clauseLockedAsk" },
  price_rise: { name: "clauseRise", ask: "clauseRiseAsk" },
  late_fee: { name: "clauseLate", ask: "clauseLateAsk" },
  exit_fee: { name: "clauseExit", ask: "clauseExitAsk" },
  no_refund: { name: "clauseRefund", ask: "clauseRefundAsk" },
  deposit: { name: "clauseDeposit", ask: "clauseDepositAsk" },
  extra_fee: { name: "clauseExtra", ask: "clauseExtraAsk" },
  can_change: { name: "clauseChange", ask: "clauseChangeAsk" },
}

/** Finds the sentences that can cost money later, and says what to ask before signing. */
export default function SmallPrintPage() {
  const { t } = useLanguage()
  const copy = useCopy()
  const [text, setText] = useState("")
  const [photo, setPhoto] = useState<Blob | null>(null)
  const [busy, setBusy] = useState(false)
  const [found, setFound] = useState<SmallPrint | null>(null)

  async function read(agreement: Parameters<typeof toolsApi.readSmallPrint>[0]) {
    setBusy(true)
    setPhoto(null)
    setFound(null)
    try {
      setFound(await toolsApi.readSmallPrint(agreement))
    } catch (error) {
      toast.error(t(toolErrorKey(error, "smallFailed")))
    } finally {
      setBusy(false)
    }
  }
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (text.trim()) void read({ text: text.trim() })
  }
  const kinds = [...new Set(found?.clauses.map(({ kind }) => kind))]

  return (
    <ToolPage>
      <ToolCard
        character="broker"
        mood="annoyed"
        title={t("smallTitle")}
        text={t("smallText")}
        privacy={t("smallPrivacy")}
      >
        {photo ? (
          <RedactPhoto
            photo={photo}
            onDone={(picture) => void read({ picture })}
            onCancel={() => setPhoto(null)}
          />
        ) : (
          <form onSubmit={submit} className="flex w-full flex-col gap-3">
            <Label htmlFor="agreement">{t("smallPaste")}</Label>
            <Textarea
              id="agreement"
              value={text}
              maxLength={6000}
              className="max-h-80 min-h-36 text-base leading-relaxed"
              onChange={(event) => setText(event.target.value)}
            />
            <div className="flex flex-wrap gap-3">
              <PillButton type="submit" disabled={busy || !text.trim()}>
                {busy ? <RiLoader4Line className="animate-spin" /> : <RiSearchLine />}
                {t(busy ? "checking" : "smallRead")}
              </PillButton>
              <PhotoButton
                label={t("smallPhoto")}
                busy={busy}
                onPhoto={(file) =>
                  void toSmallJpeg(file).then(setPhoto, () => toast.error(t("photoFailed")))
                }
              />
              {!text && (
                <PillButton type="button" tone="light" onClick={() => setText(t("smallExample"))}>
                  {t("tryExample")}
                </PillButton>
              )}
            </div>
          </form>
        )}
      </ToolCard>

      {found && (
        <section className="flex animate-rise-in flex-col gap-4" role="status">
          <h2 className="heading text-3xl">
            {found.clauses.length ? t("smallFound", { count: found.clauses.length }) : t("smallNone")}
          </h2>
          <p className="leading-relaxed text-muted-foreground">{t("smallNote")}</p>
          <ol className="flex flex-col gap-3">
            {found.clauses.map(({ kind, quote }) => (
              <li key={quote} className="flex flex-col gap-2 rounded-xl border bg-card p-4">
                <h3 className="text-lg font-semibold text-[#b84a00]">{t(about[kind].name)}</h3>
                <blockquote className="border-s-2 border-saffron/50 ps-3 leading-relaxed break-words">
                  {quote}
                </blockquote>
                <p className="leading-relaxed">
                  <span className="font-medium">{t("smallAsk")}:</span> “{t(about[kind].ask)}”
                </p>
              </li>
            ))}
          </ol>
          {kinds.length > 0 && (
            <PillButton
              tone="light"
              onClick={() => void copy(kinds.map((kind) => t(about[kind].ask)).join("\n"))}
            >
              <RiFileCopyLine /> {t("smallCopy")}
            </PillButton>
          )}
          <UnderTheHood steps={found.steps} />
        </section>
      )}
    </ToolPage>
  )
}
