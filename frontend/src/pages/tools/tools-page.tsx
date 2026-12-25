import { RiArrowRightLine } from "@remixicon/react"

import { MessageWriter } from "@/components/message-writer"
import { Ornament } from "@/components/ornament"
import { PillLink } from "@/components/pill-link"
import { useLanguage } from "@/hooks/use-language"
import { ScamChecker } from "@/pages/tools/components/scam-checker"
import { paths } from "@/routes/paths"

/** Help for the moments when the money conversation is real. */
export default function ToolsPage() {
  const { t } = useLanguage()
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 pt-4 pb-16 lg:px-8 lg:pt-10">
      <header className="flex animate-rise-in flex-col items-center gap-3 text-center">
        <Ornament className="text-white" />
        <h1 className="heading text-4xl sm:text-5xl">{t("toolsTitle")}</h1>
        <p className="max-w-xl text-lg leading-relaxed text-balance">{t("toolsText")}</p>
      </header>
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        <ScamChecker />
        <MessageWriter />
      </div>
      <section className="flex flex-col items-start gap-3 rounded-xl bg-primary p-6 text-primary-foreground sm:p-8">
        <h2 className="heading text-2xl sm:text-3xl">{t("billTitle")}</h2>
        <p className="max-w-2xl leading-relaxed opacity-85">{t("billText")}</p>
        <PillLink to={paths.briefing("own")} tone="light" className="mt-1">
          {t("play")} <RiArrowRightLine />
        </PillLink>
      </section>
    </main>
  )
}
