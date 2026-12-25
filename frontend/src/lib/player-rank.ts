import type { TextKey } from "@/hooks/use-language"

const ranks: { from: number; name: TextKey }[] = [
  { from: 0, name: "rank0" },
  { from: 500, name: "rank1" },
  { from: 1500, name: "rank2" },
  { from: 3000, name: "rank3" },
  { from: 5000, name: "rank4" },
]

/** The title a player has earned, and how close they are to the next one, from 0 to 1. */
export function playerRank(points: number) {
  const index = ranks.findLastIndex((rank) => points >= rank.from)
  const { from, name } = ranks[index]
  const next = ranks[index + 1]
  return { name, progress: next ? (points - from) / (next.from - from) : 1 }
}
