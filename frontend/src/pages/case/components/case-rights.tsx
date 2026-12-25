import { useEffect, useRef } from "react"
import { RiArrowRightLine } from "@remixicon/react"
import { Link } from "react-router"

import { RightsCard } from "@/components/rights-card"
import { useContent } from "@/hooks/use-content"
import { useLanguage } from "@/hooks/use-language"
import { toolsApi } from "@/lib/api/tools-api"
import { cases, type ReadyCase } from "@/lib/cases"
import { isRightsCard, type RightsCardId, type RightsCardText } from "@/lib/rights"
import { paths } from "@/routes/paths"

const MAX_CARDS = 2

/** The rights cards that fit this case. Found once, then kept with the case. */
export function CaseRights({ item }: { item: ReadyCase }) {
  const { t, language } = useLanguage()
  const texts = useContent<Record<RightsCardId, RightsCardText>>("rights")
  const asked = useRef(false)
  const { id, topic, facts, rights } = item

  useEffect(() => {
    if (rights || asked.current) return
    asked.current = true
    toolsApi
      .findRights([topic, ...facts].join(". ").slice(0, 600), language)
      .then(({ cards }) => cases.update(id, { rights: cards.filter(isRightsCard) }))
      // The plan works without them
      .catch(() => {})
  }, [facts, id, language, rights, topic])

  if (!texts || !rights?.length) return null
  return (
    <section className="flex flex-col gap-3">
      <h2 className="heading text-2xl">{t("rightsFit")}</h2>
      {rights.slice(0, MAX_CARDS).map((card) => (
        <RightsCard key={card} id={card} text={texts[card]} />
      ))}
      <Link
        to={paths.rights}
        className="flex w-fit items-center gap-1 font-medium underline-offset-4 hover:underline"
      >
        {t("rightsSeeAll")} <RiArrowRightLine className="size-4.5" />
      </Link>
    </section>
  )
}
