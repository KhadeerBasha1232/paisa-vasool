/** Hears only how loud it is. Nothing is recorded and no sound leaves the device. */
export interface MicLevel {
  /** From 0 to 1 */
  read: () => number
  close: () => void
}

/** Reads the loudness of a microphone that is already open, and leaves it open. */
export function levelOf(stream: MediaStream): MicLevel {
  const context = new AudioContext()
  const analyser = context.createAnalyser()
  analyser.fftSize = 1024
  context.createMediaStreamSource(stream).connect(analyser)
  void context.resume()
  const samples = new Uint8Array(analyser.fftSize)
  return {
    read: () => {
      analyser.getByteTimeDomainData(samples)
      let total = 0
      for (const sample of samples) total += ((sample - 128) / 128) ** 2
      return Math.min(1, Math.sqrt(total / samples.length) * 4)
    },
    close: () => void context.close(),
  }
}

export async function openMicLevel(): Promise<MicLevel> {
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 },
  })
  const level = levelOf(stream)
  return {
    read: level.read,
    close: () => {
      stream.getTracks().forEach((track) => track.stop())
      level.close()
    },
  }
}
