import { RiGlobalLine } from "@remixicon/react"

import { useLanguage } from "@/hooks/use-language"
import { isLanguage, languages } from "@/lib/languages"

/** A compact language switch for the header. */
export function LanguageSelect() {
  const { language, setLanguage, t } = useLanguage()
  return (
    <label className="relative flex h-9 items-center rounded-full ps-2.5 pe-1.5 transition-colors focus-within:ring-3 focus-within:ring-ring/50 hover:bg-white/60 md:h-8">
      <RiGlobalLine className="hidden size-4 shrink-0 sm:block" />
      <span className="sr-only">{t("chooseLanguage")}</span>
      <select
        value={language}
        onChange={(event) => isLanguage(event.target.value) && setLanguage(event.target.value)}
        className="h-full max-w-20 cursor-pointer bg-transparent font-names text-sm font-medium outline-none sm:max-w-28 sm:ps-1.5"
      >
        {languages.map((item) => (
          <option key={item.code} value={item.code} className="font-names">
            {item.name}
          </option>
        ))}
      </select>
    </label>
  )
}
