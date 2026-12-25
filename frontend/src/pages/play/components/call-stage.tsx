import { CharacterAvatar } from "@/components/characters/character-avatar"
import { StrainMarks } from "@/components/characters/strain-marks"
import { cn } from "@/lib/utils"
import type { GameState, Speaker } from "@/types/game"

export interface CallStageProps {
  level: string
  state: GameState
  /** Rupees between the first offer and the best one */
  possible: number
  /** The boss fight puts two people on the call, and this one is talking */
  speaker: Speaker
  isDuo: boolean
}

/** How hard the player has pushed, from 0 to 3. Good arguments and lost patience both show. */
function strainOf(state: GameState, possible: number) {
  const won = Math.abs(state.offer - state.opening) / Math.max(1, possible)
  const lost = 1 - state.patience / Math.max(1, state.max_patience)
  const pressure = Math.max(won, lost)
  return pressure >= 0.75 ? 3 : pressure >= 0.5 ? 2 : pressure >= 0.3 ? 1 : 0
}

/** The people on the call. The one who is talking moves to the front. */
export function CallStage({ level, state, possible, speaker, isDuo }: CallStageProps) {
  const strain = state.mood === "happy" ? 0 : strainOf(state, possible)
  if (!isDuo) {
    return (
      <span className="relative block size-full">
        <CharacterAvatar character={level} mood={state.mood} alive className="size-full" />
        <StrainMarks strain={strain} />
      </span>
    )
  }
  return (
    <span className="relative block size-full">
      {(["main", "partner"] as const).map((person) => {
        const talking = person === speaker
        return (
          <span
            key={person}
            className={cn(
              "absolute inset-0 transition-all duration-500 ease-out",
              person === "main" ? "-translate-x-[42%]" : "translate-x-[42%]",
              talking ? "z-10" : "scale-75 opacity-80 [--voice:0]!"
            )}
          >
            <CharacterAvatar
              character={person === "main" ? level : "partner"}
              mood={state.mood}
              alive
              className="size-full ring-4 ring-white/70"
            />
            {talking && <StrainMarks strain={strain} />}
          </span>
        )
      })}
    </span>
  )
}
