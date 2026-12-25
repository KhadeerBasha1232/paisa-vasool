import { gameApi } from "@/lib/api/game-api"
import { audioPlayer } from "@/lib/audio-player"
import type { Speaker } from "@/types/game"

export interface SpokenReply {
  text: string
  speaker: Speaker
  /** Null when there is no sound, only the caption */
  play: (() => Promise<void>) | null
}

/** Waits for the character's reply to a turn. With `streams`, it is ready once the caption is. */
export async function fetchReply(
  gameId: string,
  turnId: string,
  streams: boolean,
  signal: AbortSignal
): Promise<SpokenReply> {
  if (!streams) {
    const { text, speaker, audio } = await gameApi.reply(gameId, turnId, signal)
    return { text, speaker, play: audio ? () => audioPlayer.playBase64(audio) : null }
  }
  const parts = gameApi.replyStream(gameId, turnId, signal)
  const { value: caption } = await parts.next()
  if (!caption?.text) throw new Error("The reply stopped early")
  return {
    text: caption.text,
    speaker: caption.speaker ?? "main",
    play: () => audioPlayer.playPieces(parts),
  }
}
