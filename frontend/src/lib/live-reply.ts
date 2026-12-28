import { gameApi } from "@/lib/api/game-api"
import { audioPlayer } from "@/lib/audio-player"
import type { Speaker } from "@/types/game"
import type { WorkStep } from "@/types/steps"

export interface SpokenReply {
  text: string
  speaker: Speaker
  /** Null when there is no sound, only the caption */
  play: (() => Promise<void>) | null
  /** Known once all of the voice has arrived */
  steps: Promise<WorkStep[]>
}

/** Waits for the character's reply to a turn. With `streams`, it is ready once the caption is. */
export async function fetchReply(
  gameId: string,
  turnId: string,
  streams: boolean,
  signal: AbortSignal
): Promise<SpokenReply> {
  if (!streams) {
    const { text, speaker, audio, steps = [] } = await gameApi.reply(gameId, turnId, signal)
    return {
      text,
      speaker,
      play: audio ? () => audioPlayer.playBase64(audio) : null,
      steps: Promise.resolve(steps),
    }
  }
  const parts = gameApi.replyStream(gameId, turnId, signal)
  const { value: caption } = await parts.next()
  if (!caption?.text) throw new Error("The reply stopped early")
  let tell: (steps: WorkStep[]) => void = () => {}
  const steps = new Promise<WorkStep[]>((resolve) => (tell = resolve))
  async function* voice() {
    for await (const part of parts) {
      if (part.steps) tell(part.steps)
      else yield part
    }
  }
  return {
    text: caption.text,
    speaker: caption.speaker ?? "main",
    play: () => audioPlayer.playPieces(voice()),
    steps,
  }
}
