import { useState } from "react"
import { RiArrowRightLine, RiLoader4Line, RiTimerFlashLine } from "@remixicon/react"
import { toast } from "sonner"

import { CharacterAvatar } from "@/components/characters/character-avatar"
import { PassportCard } from "@/components/passport-card"
import { PillButton } from "@/components/pill-button"
import { SkillMap } from "@/components/skill-map"
import { useLanguage } from "@/hooks/use-language"
import { toolsApi } from "@/lib/api/tools-api"
import { audioPlayer } from "@/lib/audio-player"
import { skills, useSkillMap } from "@/lib/skills"
import { toolErrorKey } from "@/lib/tool-error"
import { cn } from "@/lib/utils"
import { QuickTurn } from "@/pages/quick/components/quick-turn"
import type { Skill } from "@/types/game"
import type { QuickRound } from "@/types/tools"

/** Six quick lines to answer, then the skill to work on next. */
export default function QuickPage() {
  const { t, language } = useLanguage()
  const { weakest } = useSkillMap()
  const [round, setRound] = useState<QuickRound | null>(null)
  const [results, setResults] = useState<(Skill | null)[]>([])
  const [busy, setBusy] = useState(false)
  const line = round?.lines[results.length]
  const finished = round !== null && !line
  const landed = results.filter(Boolean).length

  const start = async () => {
    audioPlayer.unlock()
    setBusy(true)
    try {
      const next = await toolsApi.startQuick(language)
      next.lines.forEach(({ audio_url: url }) => audioPlayer.preload(url))
      setResults([])
      setRound(next)
    } catch (error) {
      toast.error(t(toolErrorKey(error)))
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-8 px-5 pt-4 pb-16 lg:pt-10">
      <header className="flex animate-rise-in flex-col items-center gap-3 text-center">
        <h1 className="heading text-4xl sm:text-5xl">{t("quickTitle")}</h1>
        {!round && <p className="text-lg leading-relaxed text-balance">{t("quickText")}</p>}
      </header>

      {round && (
        <ol className="mx-auto flex gap-2.5" aria-label={t("quickTitle")}>
          {round.lines.map(({ key }, index) => (
            <li
              key={key}
              className={cn(
                "size-3.5 rounded-full border-2 border-primary/25 transition-colors",
                index === results.length && "border-saffron",
                index < results.length && (results[index] ? "border-gain bg-gain" : "bg-primary/20")
              )}
            />
          ))}
        </ol>
      )}

      {line && round && (
        <QuickTurn
          key={line.key}
          roundId={round.id}
          line={line}
          onDone={(skill) => setResults([...results, skill])}
        />
      )}

      {finished && (
        <section
          role="status"
          className="flex animate-rise-in flex-col items-center gap-3 rounded-xl bg-primary p-7 text-center text-primary-foreground"
        >
          <p className="heading text-4xl">{t("quickDone", { count: landed })}</p>
          <p className="mt-2 opacity-80">{t("quickWeak")}</p>
          <p className="text-xl font-semibold">{t(skills[weakest.skill].name)}</p>
          <p className="leading-relaxed opacity-90">{t(skills[weakest.skill].tip)}</p>
        </section>
      )}

      {!line && (
        <>
          {!round && (
            <CharacterAvatar
              character="gym"
              mood="happy"
              alive
              className="mx-auto size-44 ring-4 ring-white/70"
            />
          )}
          <PillButton
            className="mx-auto min-h-14 px-8 text-lg"
            disabled={busy}
            onClick={() => void start()}
          >
            {busy ? <RiLoader4Line className="animate-spin" /> : <RiTimerFlashLine />}
            {t(round ? "quickAgain" : "quickStart")} <RiArrowRightLine />
          </PillButton>
          <SkillMap />
          <PassportCard />
          <p className="text-center text-sm text-muted-foreground">{t("privacy")}</p>
        </>
      )}
    </main>
  )
}
