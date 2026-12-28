import type { TextKey } from "@/hooks/use-language"
import { paths } from "@/routes/paths"

export interface AskPlace {
  to: string
  name: TextKey
  /** The page can use what was just said */
  takesWords?: boolean
}

/** Where each action leads. The names come from backend/app/game/actions.py */
const places: Record<string, AskPlace | undefined> = {
  case: { to: paths.cases, name: "caseTitle", takesWords: true },
  scam_check: { to: paths.scamCheck, name: "tileScam" },
  pause: { to: paths.pause, name: "tilePause" },
  bill: { to: paths.billCheck, name: "tileBill" },
  evidence: { to: paths.evidence, name: "evTitle" },
  offer: { to: paths.offerLetter, name: "tileOffer" },
  emi: { to: paths.emi, name: "tileEmi", takesWords: true },
  excuse: { to: paths.excuse, name: "tileExcuse", takesWords: true },
  message: { to: paths.message, name: "tileWrite" },
  rights: { to: paths.rights, name: "tileRights", takesWords: true },
  family: { to: paths.family, name: "tileFamily" },
  savings: { to: paths.savings, name: "tileSavings" },
  promises: { to: paths.promises, name: "tilePromises" },
  talk: { to: paths.talk, name: "talkTitle" },
  lines: { to: paths.lines, name: "linesTitle" },
  small_print: { to: paths.smallPrint, name: "smallTitle" },
  price: { to: paths.price, name: "priceTitle" },
  wait: { to: paths.wait, name: "waitTitle" },
  spent: { to: paths.spent, name: "spentTitle", takesWords: true },
  repeats: { to: paths.repeats, name: "repTitle" },
  dates: { to: paths.dates, name: "datesTitle" },
  split: { to: paths.split, name: "splitTitle" },
  deal: { to: paths.deal, name: "dealTitle" },
  practice: { to: paths.levels, name: "navPractise" },
  story: { to: paths.story, name: "storyTitle" },
  quick: { to: paths.quick, name: "quickTitle" },
  challenge: { to: paths.habit, name: "habitTitle" },
  progress: { to: paths.progress, name: "navProgress" },
  how: { to: paths.howItWorks, name: "navHow" },
}

export function placeFor(action: string) {
  return places[action]
}
