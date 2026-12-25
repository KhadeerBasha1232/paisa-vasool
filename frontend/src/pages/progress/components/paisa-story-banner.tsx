import { RiArrowRightLine } from "@remixicon/react"

import { PillLink } from "@/components/pill-link"
import { useLanguage } from "@/hooks/use-language"
import { paths } from "@/routes/paths"

/** Leads to the year-end story made from this device's progress. */
export function PaisaStoryBanner() {
  const { t } = useLanguage()
  return (
    <section className="flex flex-col items-start gap-3 rounded-xl bg-linear-to-br from-[#ffc48c] to-[#c6d0ff] p-6 sm:p-8">
      <h2 className="heading text-3xl">{t("wrapTitle")}</h2>
      <p className="text-lg leading-relaxed">{t("wrapText")}</p>
      <PillLink to={paths.paisaStory}>
        {t("wrapTitle")} <RiArrowRightLine />
      </PillLink>
    </section>
  )
}
