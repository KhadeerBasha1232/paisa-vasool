import { useEffect, useState } from "react"

import { useLanguage } from "@/hooks/use-language"
import type { LanguageCode } from "@/lib/languages"

const files = import.meta.glob<unknown>("../content/*/*.json", { import: "default" })

/** Longer written text, such as the story. It is downloaded only on the page that needs it. */
export function useContent<T>(topic: string): T | null {
  const { language } = useLanguage()
  return useFile<T>(topic, language)?.text ?? null
}

/** The same text in a language that isn't the one on screen. Null until it has arrived. */
export function useContentIn<T>(topic: string, language: LanguageCode): T | null {
  const file = useFile<T>(topic, language)
  return file?.language === language ? file.text : null
}

function useFile<T>(topic: string, language: LanguageCode) {
  const [content, setContent] = useState<{ language: string; text: T } | null>(null)

  useEffect(() => {
    let left = false
    const load =
      files[`../content/${topic}/${language}.json`] ?? files[`../content/${topic}/en-IN.json`]
    load()
      .then((text) => !left && setContent({ language, text: text as T }))
      // A failed download shows the page's loading state, and a new visit tries again
      .catch(() => {})
    return () => {
      left = true
    }
  }, [language, topic])

  return content
}
