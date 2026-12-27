import { useState } from "react"
import { RiLoader4Line, RiTranslate2 } from "@remixicon/react"
import { toast } from "sonner"

import { PillButton } from "@/components/pill-button"
import { useLanguage } from "@/hooks/use-language"
import { toolsApi } from "@/lib/api/tools-api"
import type { ComparedItem } from "@/lib/compare-quotes"
import { formatExact } from "@/lib/format-rupees"
import type { LanguageCode } from "@/lib/languages"
import { toolErrorKey } from "@/lib/tool-error"

export interface QuoteItemsProps {
  items: ComparedItem[]
  nameOf: (place: number) => string
}

/** The same items next to each other. Names keep their original wording. */
export function QuoteItems({ items, nameOf }: QuoteItemsProps) {
  const { t, language } = useLanguage()
  const [busy, setBusy] = useState(false)
  const [mine, setMine] = useState<{
    language: LanguageCode
    names: Record<string, string>
  } | null>(null)
  const known = mine?.language === language ? mine.names : null

  async function translate() {
    setBusy(true)
    try {
      const names = [...new Set(items.map(({ name }) => name.slice(0, 80)))].slice(0, 40)
      const found = await toolsApi.namesIn(names, language)
      setMine({
        language,
        names: Object.fromEntries(names.map((name, place) => [name, found[place] ?? ""])),
      })
    } catch (error) {
      toast.error(t(toolErrorKey(error)))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <h3 className="font-semibold">{t("quotesSame")}</h3>
      <ul className="flex w-full flex-col gap-2">
        {items.map(({ name, amounts, quantities }, index) => {
          const own = known?.[name.slice(0, 80)]
          return (
            <li key={index} className="rounded-lg border p-3">
              <p className="font-medium break-words">{name}</p>
              {own && own !== name && <p className="break-words">{own}</p>}
              {amounts.filter((amount) => amount !== null).length === 1 && (
                <p className="text-sm text-muted-foreground">{t("quotesOnly")}</p>
              )}
              <dl className="mt-1 flex flex-wrap gap-x-5 gap-y-1 text-sm">
                {amounts.map(
                  (amount, place) =>
                    amount !== null && (
                      <div key={place} className="flex flex-wrap gap-x-1.5">
                        <dt className="max-w-32 truncate text-muted-foreground">{nameOf(place)}</dt>
                        <dd className="font-semibold tabular-nums">{formatExact(amount)}</dd>
                        {quantities[place] !== null && (
                          <dd>({t("qCount", { count: quantities[place] })})</dd>
                        )}
                      </div>
                    )
                )}
              </dl>
            </li>
          )
        })}
      </ul>
      {!known && (
        <PillButton
          tone="light"
          className="h-auto min-h-11 self-start py-2 text-sm"
          disabled={busy}
          onClick={() => void translate()}
        >
          {busy ? <RiLoader4Line className="animate-spin" /> : <RiTranslate2 />} {t("qMine")}
        </PillButton>
      )}
    </>
  )
}
