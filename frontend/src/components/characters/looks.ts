import type { Mood } from "@/types/game"

/** The colour behind each character. */
export const backgrounds: Record<string, string> = {
  landlord: "linear-gradient(160deg, #ffe9d2, #ffc48c)",
  partner: "linear-gradient(160deg, #ffe0ea, #f7a9c4)",
  auto: "linear-gradient(160deg, #fff3bf, #ffd84d)",
  repair: "linear-gradient(160deg, #d8f5f0, #8edcd0)",
  friend: "linear-gradient(160deg, #e3e8ff, #b9c4ff)",
  gym: "linear-gradient(160deg, #ffe3e0, #ffb9a8)",
  hr: "linear-gradient(160deg, #dff3ea, #a9dcc6)",
  caterer: "linear-gradient(160deg, #ffe6cc, #ffb066)",
  swap: "linear-gradient(160deg, #e4f3d6, #b3d992)",
  boss: "linear-gradient(120deg, #ffcf9e, #f7a9c4)",
  own: "linear-gradient(160deg, #eee6ff, #c6b1f7)",
  scam: "linear-gradient(160deg, #e3e6f1, #b4bace)",
  power: "linear-gradient(160deg, #e3e6f1, #b4bace)",
  refund: "linear-gradient(160deg, #e3e6f1, #b4bace)",
  relative: "linear-gradient(160deg, #e3e6f1, #b4bace)",
  broker: "linear-gradient(160deg, #f6e3f7, #dcaee3)",
  care: "linear-gradient(160deg, #dbeefb, #9fd0f2)",
  job: "linear-gradient(160deg, #e3e6f1, #b4bace)",
}

// Tall hats need the room that other heads leave empty
const HATS = ["caterer", "scam"]

/** How much to enlarge a picture so the face fills its frame. */
export function portraitZoom(character: string) {
  return HATS.includes(character) ? 1.04 : 1.2
}

export type Frame = 0 | 1 | 2 | "blink"

/** One picture of a character. Frames 0 to 2 open the mouth, and all of them share one pose. */
export function portraitUrl(character: string, mood: Mood, frame: Frame = 0) {
  // The boss fight starts with a face players already know
  const person = character === "boss" || !(character in backgrounds) ? "landlord" : character
  return `/characters/${person}/${mood}-${frame}.webp`
}

const FRAMES: Frame[] = [0, 1, 2, "blink"]
const MOODS: Mood[] = ["warm", "hurt", "annoyed", "angry", "happy"]

/** Fetches every expression, so a face never flickers when its mood changes mid-call. */
export function preloadPortraits(character: string) {
  for (const mood of MOODS) {
    for (const frame of FRAMES) new Image().src = portraitUrl(character, mood, frame)
  }
}
