import { RiGlobalLine } from "@remixicon/react"

import { useLanguage } from "@/hooks/use-language"
import { isLanguage, languages } from "@/lib/languages"

/** A compact language switch for the header. */
export function LanguageSelect() {
  const { language, setLanguage, t } = useLanguage()
  return (
    <label className="relative flex h-10 items-center rounded-full bg-white/70 ps-3 pe-2 ring-1 ring-primary/10 transition-colors ring-inset focus-within:ring-3 focus-within:ring-ring/50 hover:bg-white">
      <RiGlobalLine className="hidden size-4 shrink-0 sm:block" />
      <span className="sr-only">{t("chooseLanguage")}</span>
      <select
        value={language}
        onChange={(event) => isLanguage(event.target.value) && setLanguage(event.target.value)}
        className="h-full max-w-20 cursor-pointer bg-transparent font-names text-[0.8rem] font-medium outline-none sm:max-w-28 sm:ps-2 sm:text-sm"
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
