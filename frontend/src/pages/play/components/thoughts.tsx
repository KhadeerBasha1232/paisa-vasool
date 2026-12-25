import { useState } from "react"
import { RiEyeLine } from "@remixicon/react"

import { CharacterAvatar } from "@/components/characters/character-avatar"
import { PillButton } from "@/components/pill-button"
import { useContent } from "@/hooks/use-content"
import { useLanguage } from "@/hooks/use-language"
import { formatRupees } from "@/lib/format-rupees"
import { useGame, type PlayedTurn } from "@/pages/play/hooks/use-game"
import type { Briefing, GameEvent, GameResult, Mood, Skill } from "@/types/game"

type ThoughtKey =
  Skill | Exclude<GameEvent, "improved" | "repeat_please" | "pressure" | "paid" | "stayed">
type ThoughtsText = Record<ThoughtKey, string[]>

export interface ThoughtsProps {
  briefing: Briefing
  result: GameResult
}

function keyFor({ event, skill }: PlayedTurn): ThoughtKey {
  // A point made in the same breath as saying yes still hurt first
  if (skill && event !== "final_offer") return skill
  return event === "improved" ? "proof" : (event as ThoughtKey)
}

/** The call again with the character's secret thoughts. Written lines, chosen by what happened. */
export function Thoughts({ briefing, result }: ThoughtsProps) {
  const { t } = useLanguage()
  const { turns } = useGame()
  const texts = useContent<ThoughtsText>("thoughts")
  const [open, setOpen] = useState(false)
  if (!texts || !turns.length) return null

  // The best they could have been moved to. Some levels are won by going down.
  const goesDown = [...result.used, ...result.missed].some((move) => move.effect < 0)
  const limit = result.opening + (goesDown ? -result.possible : result.possible)
  const counts: Partial<Record<ThoughtKey, number>> = {}
  // After a perfect call there was no room left, so only the second deal line is true
  const perfect = result.outcome === "deal" && result.gained === result.possible
  const pick = (key: ThoughtKey) => {
    if (perfect && key === "deal") return texts.deal[1]
    const seen = counts[key] ?? 0
    counts[key] = seen + 1
    return texts[key][seen % texts[key].length]
  }
  const replay: { said: string; thought: string; mood: Mood }[] = [
    { said: "", thought: pick("opening"), mood: "warm" },
    ...turns.map((turn) => ({
      said: turn.said,
      thought: pick(keyFor(turn)),
      mood: (turn.skill ? "hurt" : "annoyed") as Mood,
    })),
  ]
  const last = turns[turns.length - 1].event
  const end = result.outcome as ThoughtKey
  if (last !== result.outcome && texts[end]) {
    replay.push({ said: "", thought: pick(end), mood: "happy" })
  }

  return (
    <section className="flex animate-rise-in flex-col items-start gap-4 rounded-xl bg-primary p-5 text-primary-foreground sm:p-6">
      <header>
        <h2 className="heading text-2xl">{t("thoughtsTitle")}</h2>
        <p className="mt-1 opacity-80">{t("thoughtsText")}</p>
      </header>
      {!open ? (
        <PillButton tone="light" onClick={() => setOpen(true)}>
          <RiEyeLine /> {t("thoughtsShow")}
        </PillButton>
      ) : (
        <ol className="flex w-full flex-col gap-4">
          {replay.map(({ said, thought, mood }, index) => (
            <li
              key={index}
              className="flex animate-rise-in flex-col gap-2"
              style={{ animationDelay: `${Math.min(index, 8) * 120}ms` }}
            >
              {said && (
                <p className="ms-10 self-end rounded-xl bg-white/10 px-3.5 py-2 text-sm leading-relaxed break-words">
                  {said}
                </p>
              )}
              <div className="flex items-end gap-2.5">
                <CharacterAvatar character={briefing.id} mood={mood} className="size-11" />
                <p className="min-w-0 rounded-xl border border-dashed border-white/40 px-3.5 py-2 leading-relaxed italic">
                  {thought}
                </p>
              </div>
            </li>
          ))}
          {!perfect && (
            <li className="rounded-xl bg-white/10 p-4 text-lg leading-relaxed">
              {t("thoughtsReal", { amount: formatRupees(limit) })}
            </li>
          )}
        </ol>
      )}
    </section>
  )
}
