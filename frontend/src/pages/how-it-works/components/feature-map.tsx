import {
  RiBriefcase4Line,
  RiGroupLine,
  RiPhoneLine,
  RiSafe2Line,
  RiShieldCheckLine,
  type RemixiconComponentType,
} from "@remixicon/react"
import { Link } from "react-router"

import { useLanguage, type TextKey } from "@/hooks/use-language"
import { paths } from "@/routes/paths"

interface Area {
  icon: RemixiconComponentType
  title: TextKey
  features: { name: TextKey; to: string }[]
}

const areas: Area[] = [
  {
    icon: RiPhoneLine,
    title: "navPractise",
    features: [
      { name: "storyTitle", to: paths.story },
      { name: "quickTitle", to: paths.quick },
      { name: "dailyTitle", to: paths.leaderboard },
      { name: "levelsTitle", to: paths.levels },
      { name: "timeTitle", to: paths.briefing("landlord") },
      { name: "coachMe", to: paths.levels },
      { name: "roundAgainTitle", to: paths.levels },
      { name: "theySpeak", to: paths.briefing("landlord") },
      { name: "trapTitle", to: paths.emiPractice },
      { name: "escTitle", to: paths.escape },
      { name: "passTitle", to: paths.passport },
      { name: "quietTitle", to: paths.quiet },
      { name: "earTitle", to: paths.catchPrice },
    ],
  },
  {
    icon: RiBriefcase4Line,
    title: "navCase",
    features: [
      { name: "caseTitle", to: paths.cases },
      { name: "nextTitle", to: paths.cases },
      { name: "tileExcuse", to: paths.excuse },
      { name: "tileWrite", to: paths.message },
      { name: "tilePromises", to: paths.promises },
      { name: "splitTitle", to: paths.split },
      { name: "dealTitle", to: paths.deal },
    ],
  },
  {
    icon: RiShieldCheckLine,
    title: "navProtect",
    features: [
      { name: "tileScam", to: paths.scamCheck },
      { name: "tileLive", to: paths.liveCall },
      { name: "tilePause", to: paths.pause },
      { name: "tileBill", to: paths.billCheck },
      { name: "evTitle", to: paths.evidence },
      { name: "proofTitle", to: paths.proof },
      { name: "proofTry", to: paths.demo },
      { name: "roundLiveTitle", to: paths.demo },
      { name: "hoodTitle", to: paths.demo },
      { name: "tileQuotes", to: paths.quotes },
      { name: "tileEmi", to: paths.emi },
      { name: "tileOffer", to: paths.offerLetter },
      { name: "tileRights", to: paths.rights },
      { name: "tileFamily", to: paths.family },
      { name: "talkTitle", to: paths.talk },
      { name: "bargTitle", to: paths.talk },
      { name: "linesTitle", to: paths.lines },
      { name: "smallTitle", to: paths.smallPrint },
      { name: "priceTitle", to: paths.price },
    ],
  },
  {
    icon: RiGroupLine,
    title: "togetherCards",
    features: [
      { name: "partyTitle", to: paths.party },
      { name: "makeTitle", to: paths.make },
    ],
  },
  {
    icon: RiSafe2Line,
    title: "navProgress",
    features: [
      { name: "jarTitle", to: paths.progress },
      { name: "weekTitle", to: paths.progress },
      { name: "habitTitle", to: paths.habit },
      { name: "wrapTitle", to: paths.paisaStory },
      { name: "tileSavings", to: paths.savings },
      { name: "spentTitle", to: paths.spent },
      { name: "lastTitle", to: paths.spent },
      { name: "repTitle", to: paths.repeats },
      { name: "waitTitle", to: paths.wait },
      { name: "datesTitle", to: paths.dates },
      { name: "dataTitle", to: paths.myData },
    ],
  },
]

/** Every part of the app in five areas. Each name opens it. */
export function FeatureMap() {
  const { t } = useLanguage()
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {areas.map(({ icon: Icon, title, features }) => (
        <li key={title} className="reveal rounded-xl border bg-card p-5">
          <h3 className="flex items-center gap-2.5 text-xl font-semibold">
            <Icon className="size-6 shrink-0 text-saffron" /> {t(title)}
          </h3>
          <ul className="mt-3 flex flex-col">
            {features.map(({ name, to }) => (
              <li key={name}>
                <Link
                  to={to}
                  className="block rounded-sm py-1.5 leading-snug underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  {t(name)}
                </Link>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  )
}
