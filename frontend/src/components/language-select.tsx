import { RiGlobalLine } from "@remixicon/react"

import { useLanguage } from "@/hooks/use-language"
import { isPlayable, languages } from "@/lib/languages"

/** A compact language switch for the header. */
export function LanguageSelect() {
  const { language, setLanguage, t } = useLanguage()
  return (
    <label className="relative flex h-10 items-center rounded-full bg-white/70 ps-3 pe-2 ring-1 ring-primary/10 ring-inset focus-within:ring-3 focus-within:ring-ring/50">
      <RiGlobalLine className="size-4 shrink-0" />
      <span className="sr-only">{t("chooseLanguage")}</span>
      <select
        value={language}
        onChange={(event) => isPlayable(event.target.value) && setLanguage(event.target.value)}
        className="h-full cursor-pointer bg-transparent ps-2 text-sm font-medium outline-none"
      >
        {languages
          .filter((item) => item.playable)
          .map((item) => (
            <option key={item.code} value={item.code}>
              {item.name}
            </option>
          ))}
      </select>
    </label>
  )
}
