const RATE = 24_000
/** Sarvam uses at most 15 seconds of a voice */
const MAX_SECONDS = 14.5
const HEADER_BYTES = 44

/** Turns a recording into a mono WAV, which browsers can't record themselves. */
export async function toWav(recording: Blob): Promise<Blob> {
  const context = new OfflineAudioContext(1, 1, RATE)
  const sound = await context.decodeAudioData(await recording.arrayBuffer())
  const samples = sound.getChannelData(0).subarray(0, Math.floor(MAX_SECONDS * RATE))
  const view = new DataView(new ArrayBuffer(HEADER_BYTES + samples.length * 2))
  const write = (offset: number, text: string) =>
    [...text].forEach((char, index) => view.setUint8(offset + index, char.charCodeAt(0)))
  write(0, "RIFF")
  view.setUint32(4, 36 + samples.length * 2, true)
  write(8, "WAVEfmt ")
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, 1, true)
  view.setUint32(24, RATE, true)
  view.setUint32(28, RATE * 2, true)
  view.setUint16(32, 2, true)
  view.setUint16(34, 16, true)
  write(36, "data")
  view.setUint32(40, samples.length * 2, true)
  samples.forEach((sample, index) => {
    const value = Math.max(-1, Math.min(1, sample))
    view.setInt16(HEADER_BYTES + index * 2, Math.round(value * 32767), true)
  })
  return new Blob([view], { type: "audio/wav" })
}
