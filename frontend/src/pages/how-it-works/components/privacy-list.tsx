import {
  RiDeleteBinLine,
  RiSmartphoneLine,
  RiUploadCloud2Line,
  type RemixiconComponentType,
} from "@remixicon/react"

import { useLanguage, type TextKey } from "@/hooks/use-language"

const places: { icon: RemixiconComponentType; title: TextKey; text: TextKey }[] = [
  { icon: RiSmartphoneLine, title: "stays", text: "staysText" },
  { icon: RiUploadCloud2Line, title: "goes", text: "goesText" },
  { icon: RiDeleteBinLine, title: "deleted", text: "deletedText" },
]

/** Where everything a player says or adds ends up. */
export function PrivacyList() {
  const { t } = useLanguage()
  return (
    <ul className="grid grid-cols-1 gap-8 md:grid-cols-3">
      {places.map(({ icon: Icon, title, text }) => (
        <li key={title} className="reveal border-t border-primary/15 pt-5">
          <Icon className="size-8 text-saffron" />
          <h3 className="mt-2 heading text-2xl">{t(title)}</h3>
          <p className="mt-2 leading-relaxed text-muted-foreground">{t(text)}</p>
        </li>
      ))}
    </ul>
  )
}
