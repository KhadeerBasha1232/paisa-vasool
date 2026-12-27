import { portraitUrl } from "@/components/characters/looks"
import type { TextKey } from "@/hooks/use-language"
import type { PastCall } from "@/lib/call-history"
import type { DeviceProgress } from "@/lib/device-progress"
import { formatExact, formatRupees } from "@/lib/format-rupees"
import { skills } from "@/lib/skills"
import type { Skill } from "@/types/game"

/** One card of the year-end story */
export interface StoryCard {
  id: string
  label: string
  /** The largest words on the card */
  big: string
  small: string
  portrait: string | null
  colors: [string, string]
}

export interface StoryFacts {
  calls: PastCall[]
  progress: Pick<DeviceProgress, "real" | "saved" | "goal">
  strongest: Skill
  /** A level's name in the player's language */
  nameOf: (level: string) => string
}

type Translate = (key: TextKey, values?: Record<string, string | number>) => string

/** Turns what this device remembers into six cards. */
export function storyCards({ calls, progress, strongest, nameOf }: StoryFacts, t: Translate) {
  const talks = calls.filter((call) => Object.keys(call.skills).length > 0)
  const line = [...talks].filter((call) => call.line).sort((a, b) => b.percent - a.percent)[0]
  const best = new Map<string, number>()
  for (const { level, percent } of talks) best.set(level, Math.max(best.get(level) ?? 0, percent))
  const toughest = [...best].sort((a, b) => a[1] - b[1])[0]
  const hungUp = calls.filter(
    (call) => !Object.keys(call.skills).length && call.outcome === "hung_up"
  ).length

  const cards: StoryCard[] = [
    {
      id: "won",
      label: t("wrapWon"),
      big: formatExact(progress.real + progress.saved),
      small: t("wrapWonText", {
        real: formatExact(progress.real),
        practice: formatRupees(progress.saved),
      }),
      portrait: portraitUrl("own", "happy"),
      colors: ["#ff7a14", "#ffc48c"],
    },
    {
      id: "line",
      label: t("wrapLine"),
      big: line ? `“${line.line}”` : t("wrapLineNone"),
      small: line ? nameOf(line.level) : "",
      portrait: line ? portraitUrl(line.level, "hurt") : null,
      colors: ["#8f9dff", "#dfe4ff"],
    },
    {
      id: "tough",
      label: t("wrapTough"),
      big: toughest ? nameOf(toughest[0]) : "–",
      small: toughest ? t("wrapToughText", { percent: toughest[1] }) : "",
      portrait: toughest ? portraitUrl(toughest[0], "angry") : null,
      colors: ["#f7a9c4", "#ffe0ea"],
    },
    {
      id: "skill",
      label: t("wrapSkill"),
      big: t(skills[strongest].name),
      small: t(skills[strongest].tip),
      portrait: portraitUrl("gym", "happy"),
      colors: ["#8edcd0", "#e2f8f4"],
    },
    {
      id: "scam",
      label: t("wrapScam"),
      big: String(hungUp),
      small: t("wrapScamText"),
      portrait: portraitUrl("scam", "angry"),
      colors: ["#b4bace", "#eceef5"],
    },
    {
      id: "goal",
      label: t(progress.goal ? "wrapGoal" : "wrapGoalNone"),
      big: progress.goal?.name ?? "2027",
      small: progress.goal ? formatRupees(progress.goal.amount) : "",
      portrait: portraitUrl("partner", "happy"),
      colors: ["#ffd84d", "#fff3bf"],
    },
  ]
  return cards
}
