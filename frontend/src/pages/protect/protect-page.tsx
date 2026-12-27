import type { CSSProperties } from "react"
import {
  RiAlarmWarningLine,
  RiBillLine,
  RiChatQuoteLine,
  RiChatVoiceLine,
  RiFileList3Line,
  RiLogoutBoxRLine,
  RiParentLine,
  RiPauseCircleLine,
  RiPercentLine,
  RiPhoneLine,
  RiPriceTag3Line,
  RiQuestionAnswerLine,
  RiScales3Line,
  RiSeedlingLine,
  RiShoppingBag3Line,
  RiTimerLine,
  type RemixiconComponentType,
} from "@remixicon/react"
import { Link } from "react-router"

import { Ornament } from "@/components/ornament"
import { useLanguage, type TextKey } from "@/hooks/use-language"
import { paths } from "@/routes/paths"

interface Tile {
  to: string
  icon: RemixiconComponentType
  title: TextKey
  text: TextKey
}

const groups: { title: TextKey; tiles: Tile[] }[] = [
  {
    title: "groupCheck",
    tiles: [
      {
        to: paths.scamCheck,
        icon: RiAlarmWarningLine,
        title: "tileScam",
        text: "tileScamText",
      },
      { to: paths.pause, icon: RiPauseCircleLine, title: "tilePause", text: "tilePauseText" },
      { to: paths.billCheck, icon: RiBillLine, title: "tileBill", text: "tileBillText" },
      { to: paths.proof, icon: RiFileList3Line, title: "proofTitle", text: "proofText" },
      { to: paths.evidence, icon: RiQuestionAnswerLine, title: "evTitle", text: "evText" },
      { to: paths.offerLetter, icon: RiFileList3Line, title: "tileOffer", text: "tileOfferText" },
      { to: paths.quotes, icon: RiPriceTag3Line, title: "tileQuotes", text: "tileQuotesText" },
      { to: paths.emi, icon: RiPercentLine, title: "tileEmi", text: "tileEmiText" },
    ],
  },
  {
    title: "groupKnow",
    tiles: [
      { to: paths.rights, icon: RiScales3Line, title: "tileRights", text: "tileRightsText" },
      { to: paths.emiPractice, icon: RiShoppingBag3Line, title: "trapTitle", text: "trapText" },
      { to: paths.escape, icon: RiLogoutBoxRLine, title: "escTitle", text: "escText" },
      { to: paths.liveCall, icon: RiPhoneLine, title: "tileLive", text: "tileLiveText" },
      { to: paths.family, icon: RiParentLine, title: "tileFamily", text: "tileFamilyText" },
    ],
  },
  {
    title: "groupSay",
    tiles: [
      { to: paths.excuse, icon: RiChatQuoteLine, title: "tileExcuse", text: "tileExcuseText" },
      { to: paths.message, icon: RiChatVoiceLine, title: "tileWrite", text: "tileWriteText" },
    ],
  },
  {
    title: "groupKeep",
    tiles: [
      { to: paths.promises, icon: RiTimerLine, title: "tilePromises", text: "tilePromisesText" },
      { to: paths.savings, icon: RiSeedlingLine, title: "tileSavings", text: "tileSavingsText" },
    ],
  },
]

/** Every tool for real life, in four groups. */
export default function ProtectPage() {
  const { t } = useLanguage()
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-5 pt-4 pb-16 lg:px-8 lg:pt-10">
      <header className="flex animate-rise-in flex-col items-center gap-3 text-center">
        <Ornament className="text-white" />
        <h1 className="heading text-4xl sm:text-5xl">{t("protectTitle")}</h1>
        <p className="max-w-xl text-lg leading-relaxed text-balance">{t("protectText")}</p>
      </header>
      {groups.map(({ title, tiles }) => (
        <section key={title} className="flex flex-col gap-3">
          <h2 className="font-semibold">{t(title)}</h2>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {tiles.map(({ to, icon: Icon, title: name, text }, index) => (
              <li key={to}>
                <Link
                  to={to}
                  style={{ "--delay": `${index * 60}ms` } as CSSProperties}
                  className="group flex h-full animate-rise-in items-start gap-3.5 rounded-xl border bg-card p-4 transition-colors outline-none hover:border-primary/25 focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-saffron/10 text-[#b84a00] transition-transform group-hover:scale-105">
                    <Icon className="size-6" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-lg leading-snug font-semibold">{t(name)}</span>
                    <span className="mt-0.5 block leading-snug text-muted-foreground">
                      {t(text)}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  )
}
