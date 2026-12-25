import { useGame } from "@/pages/play/hooks/use-game"
import { paths } from "@/routes/paths"

/** Where the player came from: their case, the story, a family drill or the level list. */
export function useWayBack() {
  const { inDrill, inStory, moneyCase } = useGame()
  if (moneyCase) return paths.case(moneyCase.id, "rehearse")
  if (inStory) return paths.story
  return inDrill ? paths.drill : paths.levels
}
