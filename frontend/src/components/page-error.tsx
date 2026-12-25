import { RiRefreshLine } from "@remixicon/react"

import { Ornament } from "@/components/ornament"
import { PillButton } from "@/components/pill-button"
import { useLanguage } from "@/hooks/use-language"

/** Shown when a page can't be opened or breaks, instead of a blank screen. */
export function PageError() {
  const { t } = useLanguage()
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 px-5 text-center">
      <Ornament className="text-saffron" />
      <h1 className="heading text-3xl">{t("loadFailed")}</h1>
      <PillButton onClick={() => window.location.reload()}>
        <RiRefreshLine /> {t("tryAgain")}
      </PillButton>
    </main>
  )
}
