import { RiArrowRightLine } from "@remixicon/react"
import { Link } from "react-router"

import { CharacterAvatar } from "@/components/characters/character-avatar"
import { backgrounds } from "@/components/characters/looks"
import { useLanguage, type TextKey } from "@/hooks/use-language"
import { paths } from "@/routes/paths"

const cards: { to: string; character: string; title: TextKey; text: TextKey }[] = [
  { to: paths.cases, character: "own", title: "homeCaseTitle", text: "homeCaseText" },
  { to: paths.talk, character: "auto", title: "talkTitle", text: "talkText" },
  { to: paths.family, character: "partner", title: "homeProtectTitle", text: "homeProtectText" },
]

/** The three ways the app helps outside the game. */
export function RealLifeCards() {
  const { t } = useLanguage()
  return (
    <ul className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      {cards.map(({ to, character, title, text }) => (
        <li key={to} className="reveal">
          <Link
            to={to}
            className="group flex h-full items-center overflow-hidden rounded-xl border bg-card transition-colors outline-none hover:border-primary/25 focus-visible:ring-3 focus-visible:ring-ring/50 lg:flex-col lg:items-stretch"
          >
            <span
              className="flex shrink-0 items-end self-stretch overflow-hidden pt-4 lg:justify-center"
              style={{ background: backgrounds[character] }}
            >
              <CharacterAvatar
                character={character}
                mood="happy"
                bare
                className="size-24 transition-transform duration-500 group-hover:scale-105 lg:size-40"
              />
            </span>
            <span className="min-w-0 flex-1 p-4 lg:p-6">
              <span className="flex items-center gap-2 text-lg leading-snug font-semibold lg:text-xl">
                <span className="min-w-0">{t(title)}</span>
                <RiArrowRightLine className="size-5 shrink-0 transition-transform group-hover:translate-x-1" />
              </span>
              <span className="mt-1 block text-sm leading-relaxed text-muted-foreground lg:text-base">
                {t(text)}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
