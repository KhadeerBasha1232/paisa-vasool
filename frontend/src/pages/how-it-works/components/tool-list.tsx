import {
  RiArrowRightLine,
  RiBillLine,
  RiChatVoiceLine,
  RiSearchEyeLine,
  RiUserVoiceLine,
  type RemixiconComponentType,
} from "@remixicon/react"

import { useLanguage, type TextKey } from "@/hooks/use-language"

interface Tool {
  icon: RemixiconComponentType
  title: TextKey
  text: TextKey
  privacy: TextKey
  /** The Sarvam products that do the work, in order */
  products: string[]
}

const tools: Tool[] = [
  {
    icon: RiSearchEyeLine,
    title: "checkTitle",
    text: "checkText",
    privacy: "checkPrivacy",
    products: ["Sarvam Prism / Token Factory (Clef)", "{code}"],
  },
  {
    icon: RiChatVoiceLine,
    title: "writeTitle",
    text: "writeText",
    privacy: "writePrivacy",
    products: ["Dictate", "Sarvam Translate"],
  },
  {
    icon: RiBillLine,
    title: "billTitle",
    text: "billText",
    privacy: "billPrivacy",
    products: ["Document AI", "{code}"],
  },
  {
    icon: RiUserVoiceLine,
    title: "ownVoiceTitle",
    text: "ownVoiceText",
    privacy: "ownVoicePrivacy",
    products: ["Saaras", "Voice Cloning"],
  },
]

/** The real-life tools: what each one does, what runs it and what happens to the data. */
export function ToolList() {
  const { t } = useLanguage()
  return (
    <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {tools.map(({ icon: Icon, title, text, privacy, products }) => (
        <li
          key={title}
          className="group reveal flex min-w-0 flex-col rounded-xl border bg-card p-6"
        >
          <Icon className="size-8 text-saffron transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-12" />
          <h3 className="mt-3 text-xl font-semibold">{t(title)}</h3>
          <p className="mt-1.5 leading-relaxed">{t(text)}</p>
          <p className="mt-3 flex flex-wrap items-center gap-2 text-sm font-medium">
            {products.map((product, index) => (
              <span key={product} className="flex items-center gap-2">
                {index > 0 && <RiArrowRightLine className="size-4 text-saffron" />}
                <span className="rounded-sm bg-secondary px-2 py-1">
                  {product === "{code}" ? t("byCode") : product}
                </span>
              </span>
            ))}
          </p>
          <p className="mt-3 border-t pt-3 text-sm leading-relaxed text-muted-foreground">
            {t(privacy)}
          </p>
        </li>
      ))}
    </ul>
  )
}
