import { useState } from "react"

import { ChoiceRow } from "@/components/choice-row"
import { ToolCard } from "@/components/tool-card"
import { ToolPage } from "@/components/tool-page"
import { useLanguage } from "@/hooks/use-language"
import { PackCompare } from "@/pages/protect/components/pack-compare"
import { SaleCheck } from "@/pages/protect/components/sale-check"

/** Is the big pack cheaper, and is the sale real? Works without a server. */
export default function PricePage() {
  const { t } = useLanguage()
  const [tab, setTab] = useState<"packs" | "sale">("packs")
  return (
    <ToolPage>
      <ToolCard character="gym" mood="happy" title={t("priceTitle")} text={t("priceText")}>
        <ChoiceRow
          label={t("priceTitle")}
          hideLabel
          options={[
            { value: "packs", text: t("packTitle") },
            { value: "sale", text: t("saleTitle") },
          ]}
          value={tab}
          onChange={setTab}
        />
        {tab === "packs" ? <PackCompare /> : <SaleCheck />}
      </ToolCard>
    </ToolPage>
  )
}
