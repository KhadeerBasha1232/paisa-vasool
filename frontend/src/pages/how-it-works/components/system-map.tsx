import {
  RiArrowDownLine,
  RiArrowRightLine,
  RiDatabase2Line,
  RiServerLine,
  RiSmartphoneLine,
  RiVoiceprintLine,
  type RemixiconComponentType,
} from "@remixicon/react"

import { useLanguage, type TextKey } from "@/hooks/use-language"
import { cn } from "@/lib/utils"

const parts: { icon: RemixiconComponentType; title: TextKey; text: TextKey; tools: string }[] = [
  {
    icon: RiSmartphoneLine,
    title: "partPhone",
    text: "partPhoneText",
    tools: "React · TypeScript · Tailwind · Three.js · Vercel",
  },
  {
    icon: RiServerLine,
    title: "partServer",
    text: "partServerText",
    tools: "Python · FastAPI · Render",
  },
  {
    icon: RiVoiceprintLine,
    title: "partSarvam",
    text: "partSarvamText",
    tools:
      "Saaras v4 · Sarvam 105B · Bulbul v4 · Prism · Clef · Dictate · Translate · Document AI · EmbeddingGemma 2 · Voice Cloning",
  },
  { icon: RiDatabase2Line, title: "partData", text: "partDataText", tools: "MongoDB" },
]

/** The pieces the app is built from, and who talks to whom. */
export function SystemMap() {
  const { t } = useLanguage()
  const card = ({ icon: Icon, title, text, tools }: (typeof parts)[number]) => (
    <article className="reveal rounded-xl border bg-card p-5">
      <Icon className="size-8 text-saffron" />
      <h3 className="mt-3 text-xl font-semibold">{t(title)}</h3>
      <p className="mt-1.5 leading-relaxed text-muted-foreground">{t(text)}</p>
      <ul className="mt-4 flex flex-wrap gap-1.5 border-t pt-4">
        {tools.split(" · ").map((tool) => (
          <li key={tool} className="rounded-sm bg-secondary px-2 py-1 text-sm font-medium">
            {tool}
          </li>
        ))}
      </ul>
    </article>
  )
  const arrow = (className?: string) => (
    <span className={cn("grid place-items-center text-saffron", className)} aria-hidden="true">
      <RiArrowDownLine className="size-6 lg:hidden" />
      <RiArrowRightLine className="hidden size-7 lg:block" />
    </span>
  )
  const [phone, server, sarvam, data] = parts
  return (
    <div className="grid gap-3 lg:grid-cols-[1fr_auto_1fr_auto_1.2fr] lg:items-center">
      {card(phone)}
      {arrow()}
      {card(server)}
      {arrow()}
      <div className="grid gap-3">
        {card(sarvam)}
        {card(data)}
      </div>
    </div>
  )
}
