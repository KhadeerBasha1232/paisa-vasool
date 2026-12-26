import { RiArrowDownSLine, RiGlobalLine } from "@remixicon/react"

import { useLanguage } from "@/hooks/use-language"
import { isLanguage, languages } from "@/lib/languages"

/** A compact language switch for the header. */
export function LanguageSelect() {
  const { language, setLanguage, t } = useLanguage()
  return (
    <label className="relative flex h-9 items-center rounded-full px-2.5 transition-colors focus-within:ring-3 focus-within:ring-ring/50 hover:bg-white/60">
      {/* On narrow phones a long name needs this space to stay beside the logo */}
      <RiGlobalLine className="size-4 shrink-0 max-[25rem]:hidden" />
      <span className="sr-only">{t("chooseLanguage")}</span>
      <select
        value={language}
        onChange={(event) => isLanguage(event.target.value) && setLanguage(event.target.value)}
        // As wide as the chosen language, not the longest one
        className="field-sizing-content h-full max-w-28 cursor-pointer appearance-none bg-transparent ps-1.5 pe-5 font-names text-sm font-medium outline-none max-[25rem]:ps-0"
      >
        {languages.map((item) => (
          <option key={item.code} value={item.code} className="font-names">
            {item.name}
          </option>
        ))}
      </select>
      <RiArrowDownSLine className="pointer-events-none absolute end-2 size-4" />
    </label>
  )
}
