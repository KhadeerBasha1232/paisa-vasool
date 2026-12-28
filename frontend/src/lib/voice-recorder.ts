import { endOfSpeech, HEAR_MS } from "@/lib/end-of-speech"
import { levelOf, type MicLevel } from "@/lib/mic-level"

// Sarvam accepts clips of up to 30 seconds
const MAX_RECORDING_MS = 28_000
const MIN_RECORDING_MS = 350
// Plenty for speech, and a quarter of the size, so a turn uploads sooner
/** Without a word for this long, the microphone is let go */
const NOBODY_MS = 10_000
const BITS_PER_SECOND = 32_000
const FORMATS = ["audio/webm;codecs=opus", "audio/mp4", "audio/ogg;codecs=opus"]

/** Records one turn at a time. The microphone stays open for the whole call. */
class VoiceRecorder {
  private stream: MediaStream | null = null
  private recorder: MediaRecorder | null = null
  private chunks: Blob[] = []
  private startedAt = 0
  private level: MicLevel | null = null

  /** Asks for the microphone. Rejects if the player says no or there isn't one. */
  async open() {
    if (this.stream?.active) return
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 },
    })
  }

  get ready() {
    return this.stream?.active ?? false
  }

  /**
   * onLimit runs if the player holds the button for longer than a clip can be. With onQuiet, it also
   * tells when the player has finished talking, or that nobody spoke at all.
   */
  start(onLimit: () => void, onQuiet?: (spoke: boolean) => void) {
    if (!this.stream || this.recorder) return
    const mimeType = FORMATS.find((type) => MediaRecorder.isTypeSupported(type))
    const recorder = new MediaRecorder(this.stream, {
      mimeType,
      audioBitsPerSecond: BITS_PER_SECOND,
    })
    this.chunks = []
    recorder.ondataavailable = (event) => this.chunks.push(event.data)
    recorder.start()
    this.recorder = recorder
    this.startedAt = performance.now()
    setTimeout(() => {
      if (this.recorder === recorder) onLimit()
    }, MAX_RECORDING_MS)
    if (onQuiet) this.listen(recorder, onQuiet)
  }

  private listen(recorder: MediaRecorder, onQuiet: (spoke: boolean) => void) {
    this.level ??= levelOf(this.stream!)
    const level = this.level
    const hear = endOfSpeech()
    let heard = 0
    const timer = setInterval(() => {
      if (this.recorder !== recorder) return clearInterval(timer)
      heard += HEAR_MS
      const now = hear(level.read())
      if (now === "done" || (now === "waiting" && heard >= NOBODY_MS)) {
        clearInterval(timer)
        onQuiet(now === "done")
      }
    }, HEAR_MS)
  }

  /** Throws the clip away and keeps the microphone for the next turn. */
  discard() {
    const recorder = this.recorder
    this.recorder = null
    if (recorder && recorder.state !== "inactive") recorder.stop()
  }

  /** Returns the clip, or null if the button was only tapped. */
  async stop(): Promise<Blob | null> {
    const recorder = this.recorder
    if (!recorder) return null
    this.recorder = null
    const longEnough = performance.now() - this.startedAt >= MIN_RECORDING_MS
    await new Promise<void>((resolve) => {
      recorder.onstop = () => resolve()
      recorder.stop()
    })
    return longEnough ? new Blob(this.chunks, { type: recorder.mimeType }) : null
  }

  close() {
    this.recorder = null
    this.level?.close()
    this.level = null
    this.stream?.getTracks().forEach((track) => track.stop())
    this.stream = null
  }
}

export const voiceRecorder = new VoiceRecorder()
