import { useEffect, useState } from "react"

import type { TextKey } from "@/hooks/use-language"
import type { LanguageCode } from "@/lib/languages"

type Texts = Partial<Record<TextKey, string>>
const files = import.meta.glob<Texts>("../locales/*.json", { import: "default" })

/** Interface text in a second language, for something two people read. Null until it has arrived. */
export function useTextsIn(language: LanguageCode) {
  const [file, setFile] = useState<{ language: LanguageCode; texts: Texts } | null>(null)
  useEffect(() => {
    let left = false
    files[`../locales/${language}.json`]()
      .then((texts) => !left && setFile({ language, texts }))
      // Without it, the labels are shown in one language
      .catch(() => {})
    return () => {
      left = true
    }
  }, [language])
  return file?.language === language ? file.texts : null
}
