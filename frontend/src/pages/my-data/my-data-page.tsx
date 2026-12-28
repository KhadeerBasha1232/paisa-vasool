import { useRef, useState } from "react"
import { RiDeleteBinLine, RiDownloadLine, RiSafe2Line, RiUploadLine } from "@remixicon/react"
import { toast } from "sonner"

import { Ornament } from "@/components/ornament"
import { PillButton } from "@/components/pill-button"
import { useLanguage } from "@/hooks/use-language"
import { myData, type Backup } from "@/lib/my-data"
import { dayFromNow } from "@/lib/promises"
import { downloadFile } from "@/lib/share"
import { paths } from "@/routes/paths"

/** Save, move or delete everything kept in this browser. Nothing goes to a server. */
export default function MyDataPage() {
  const { t } = useLanguage()
  const input = useRef<HTMLInputElement>(null)
  const [asking, setAsking] = useState<"load" | "delete" | null>(null)
  const [backup, setBackup] = useState<Backup | null>(null)

  async function choose(file: File) {
    const read = await myData.read(file)
    if (!read) return void toast.error(t("dataBad"))
    setBackup(read)
    setAsking("load")
  }
  // Every store reads the browser once at the start, so the page has to open again
  const reopen = () => window.location.assign(paths.progress)
  const confirm = () => {
    if (asking === "delete") {
      myData.remove()
      return reopen()
    }
    if (backup && myData.restore(backup)) reopen()
    else toast.error(t("storageFailed"))
  }

  const card = "flex flex-col items-start gap-3 rounded-xl border bg-card p-5"
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-5 px-5 pt-4 pb-16 lg:pt-10">
      <header className="mb-3 flex animate-rise-in flex-col items-center gap-3 text-center">
        <Ornament className="text-white" />
        <h1 className="heading text-4xl sm:text-5xl">{t("dataTitle")}</h1>
        <p className="text-lg leading-relaxed text-balance">{t("dataText")}</p>
      </header>

      <section className={card}>
        <h2 className="flex items-center gap-2 text-xl font-semibold">
          <RiSafe2Line className="size-6 shrink-0 text-saffron" /> {t("dataSaveTitle")}
        </h2>
        <p className="leading-relaxed text-muted-foreground">{t("dataSaveText")}</p>
        <PillButton
          onClick={() => downloadFile(myData.backup(), `paisa-vasool-${dayFromNow()}.json`)}
        >
          <RiDownloadLine /> {t("dataSave")}
        </PillButton>
      </section>

      <section className={card}>
        <h2 className="flex items-center gap-2 text-xl font-semibold">
          <RiUploadLine className="size-6 shrink-0 text-saffron" /> {t("dataLoadTitle")}
        </h2>
        <p className="leading-relaxed text-muted-foreground">{t("dataLoadText")}</p>
        <input
          ref={input}
          type="file"
          accept="application/json,.json"
          hidden
          aria-label={t("dataLoad")}
          onChange={(event) => {
            const file = event.target.files?.[0]
            event.target.value = ""
            if (file) void choose(file)
          }}
        />
        <PillButton tone="light" onClick={() => input.current?.click()}>
          <RiUploadLine /> {t("dataLoad")}
        </PillButton>
      </section>

      <section className={card}>
        <h2 className="flex items-center gap-2 text-xl font-semibold">
          <RiDeleteBinLine className="size-6 shrink-0 text-destructive" /> {t("dataDeleteTitle")}
        </h2>
        <p className="leading-relaxed text-muted-foreground">{t("dataDeleteText")}</p>
        <PillButton tone="light" onClick={() => setAsking("delete")}>
          <RiDeleteBinLine /> {t("dataDelete")}
        </PillButton>
      </section>

      {asking && (
        <section
          role="alertdialog"
          aria-label={t(asking === "delete" ? "dataDeleteTitle" : "dataLoadTitle")}
          className="flex animate-rise-in flex-col gap-4 rounded-xl border border-destructive/40 bg-destructive/5 p-5"
        >
          <p className="text-lg leading-relaxed">
            {t(asking === "delete" ? "dataDeleteAsk" : "dataLoadAsk")}
          </p>
          <div className="flex flex-wrap gap-3">
            <PillButton tone="light" autoFocus onClick={() => setAsking(null)}>
              {t("cancel")}
            </PillButton>
            <PillButton tone="danger" onClick={confirm}>
              {t(asking === "delete" ? "dataDeleteYes" : "dataLoadYes")}
            </PillButton>
          </div>
        </section>
      )}
    </main>
  )
}
