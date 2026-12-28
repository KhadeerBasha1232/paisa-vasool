export type Hearing = "waiting" | "talking" | "done"

/** How often the loudness should be read */
export const HEAR_MS = 50
/** A pause for breath or a thought is shorter than this */
const PAUSE_MS = 1500
/** A cough or a door is shorter than this */
const TALKING_MS = 250
/** In a silent room, breathing is quieter than this */
const QUIETEST = 0.05
/** Speech is at least this many times louder than the room */
const LOUDER = 2.2
/** Lets the room's level rise when a fan or a crowd starts */
const ROOM_RISES = 1.02

/** Notices when somebody has finished talking, from the loudness alone. Call it every HEAR_MS. */
export function endOfSpeech(): (level: number) => Hearing {
  let room = 1
  let talked = 0
  let quiet = 0
  return (level) => {
    // Speech has short gaps, so the quietest moments show how loud the room is
    room = Math.min(level, room * ROOM_RISES)
    const isLoud = level > Math.max(QUIETEST, room * LOUDER)
    if (isLoud) {
      talked += HEAR_MS
      quiet = 0
    } else quiet += HEAR_MS
    if (talked < TALKING_MS) {
      // Single noises far apart never add up to speech
      if (quiet >= PAUSE_MS) talked = 0
      return "waiting"
    }
    return quiet >= PAUSE_MS ? "done" : "talking"
  }
}
