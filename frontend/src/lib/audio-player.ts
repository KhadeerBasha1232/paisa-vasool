/** A piece of a voice that is still being made: raw sound, or a whole MP3 when that failed. */
export interface VoicePiece {
  sound?: string
  mp3?: string
}

// What the server streams: 16-bit mono
const STREAM_RATE = 24_000

function fromBase64(data: string) {
  return Uint8Array.from(atob(data), (char) => char.charCodeAt(0))
}

/** Plays the character's voice and reports how loud it is, so the face can move with it. */
class AudioPlayer {
  private context: AudioContext | null = null
  private analyser: AnalyserNode | null = null
  private samples = new Uint8Array(0)
  private stopCurrent: (() => void) | null = null
  private cache = new Map<string, Promise<AudioBuffer>>()

  /** Phones only allow sound that starts from a tap, so call this in a click handler. */
  unlock() {
    if (!this.context) {
      this.context = new AudioContext()
      this.analyser = this.context.createAnalyser()
      this.analyser.fftSize = 512
      this.samples = new Uint8Array(this.analyser.fftSize)
      this.analyser.connect(this.context.destination)
    }
    void this.context.resume()
  }

  preload(url: string) {
    void this.load(url).catch(() => {})
  }

  /** Resolves when the sound ends or is stopped. Rejects if it can't be played. */
  async playUrl(url: string) {
    await this.playBuffer(await this.load(url))
  }

  async playBase64(data: string) {
    const { buffer } = fromBase64(data)
    await this.playBuffer(await this.requireContext().decodeAudioData(buffer))
  }

  /** Plays a voice while the rest of it is still arriving. Rejects if there is no sound at all. */
  async playPieces(pieces: AsyncIterable<VoicePiece>) {
    this.stop()
    const context = this.requireContext()
    const playing = new Set<AudioBufferSourceNode>()
    let stopped = false
    let release = () => {}
    const whenStopped = new Promise<void>((resolve) => (release = resolve))
    const stop = () => {
      stopped = true
      playing.forEach((source) => source.stop())
      if (this.stopCurrent === stop) this.stopCurrent = null
      release()
    }
    this.stopCurrent = stop

    let nextStart = 0
    let last: Promise<void> | null = null
    const add = (samples: Int16Array) => {
      const buffer = context.createBuffer(1, samples.length, STREAM_RATE)
      buffer.getChannelData(0).set(Float32Array.from(samples, (sample) => sample / 32768))
      const source = context.createBufferSource()
      source.buffer = buffer
      source.connect(this.analyser!)
      // A short lead, so a slow network doesn't leave gaps between the first pieces
      nextStart = Math.max(nextStart, context.currentTime + 0.08)
      source.start(nextStart)
      nextStart += buffer.duration
      playing.add(source)
      last = new Promise((resolve) => {
        source.onended = () => {
          playing.delete(source)
          resolve()
        }
      })
    }

    const playAll = async () => {
      let spare = new Uint8Array(0)
      for await (const { sound, mp3 } of pieces) {
        if (stopped) return
        if (mp3) return this.playBase64(mp3)
        if (!sound) continue
        // A piece can end halfway through a sample
        const fresh = fromBase64(sound)
        const bytes = new Uint8Array(spare.length + fresh.length)
        bytes.set(spare)
        bytes.set(fresh, spare.length)
        const whole = bytes.length - (bytes.length % 2)
        spare = bytes.slice(whole)
        if (whole) add(new Int16Array(bytes.buffer, 0, whole / 2))
      }
      if (!last) throw new Error("No sound")
      await last
      if (this.stopCurrent === stop) this.stopCurrent = null
    }
    await Promise.race([whenStopped, playAll()])
  }

  /** A short rising chime for a good move. */
  chime() {
    this.playNotes([659, 880, 1319], 0.09)
  }

  /** Two low notes when the character loses patience. */
  thud() {
    this.playNotes([196, 147], 0.12)
  }

  /** Coins landing, for a good result. */
  coins() {
    this.playNotes([988, 1319, 1175, 1568, 1319, 1976], 0.11)
  }

  /** Two rings of a phone. */
  ring() {
    this.playNotes([880, 1109, 880, 1109, 0, 0, 880, 1109, 880, 1109], 0.1)
  }

  /** Plays notes one after another. A frequency of 0 is a rest. Silent until sound is unlocked. */
  private playNotes(frequencies: number[], gap: number) {
    const context = this.context
    if (!context) return
    frequencies.forEach((frequency, index) => {
      if (!frequency) return
      const start = context.currentTime + index * gap
      const tone = context.createOscillator()
      const volume = context.createGain()
      tone.type = "triangle"
      tone.frequency.value = frequency
      volume.gain.setValueAtTime(0.0001, start)
      volume.gain.exponentialRampToValueAtTime(0.16, start + 0.02)
      volume.gain.exponentialRampToValueAtTime(0.0001, start + 0.35)
      tone.connect(volume).connect(context.destination)
      tone.start(start)
      tone.stop(start + 0.4)
    })
  }

  stop() {
    this.stopCurrent?.()
  }

  /** Current loudness, from 0 to 1. */
  level(): number {
    if (!this.analyser || !this.stopCurrent) return 0
    this.analyser.getByteTimeDomainData(this.samples)
    let total = 0
    for (const sample of this.samples) total += ((sample - 128) / 128) ** 2
    return Math.min(1, Math.sqrt(total / this.samples.length) * 4)
  }

  private requireContext() {
    if (!this.context) throw new Error("Audio hasn't been unlocked")
    return this.context
  }

  /** Fetches a sound so it can start at once later. */
  load(url: string) {
    let buffer = this.cache.get(url)
    if (!buffer) {
      buffer = fetch(url)
        .then((response) => {
          if (!response.ok) throw new Error("Sound not found")
          return response.arrayBuffer()
        })
        .then((data) => this.requireContext().decodeAudioData(data))
      this.cache.set(url, buffer)
      // A failed sound is asked for again next time
      buffer.catch(() => this.cache.delete(url))
    }
    return buffer
  }

  private playBuffer(buffer: AudioBuffer) {
    this.stop()
    const source = this.requireContext().createBufferSource()
    source.buffer = buffer
    source.connect(this.analyser!)
    return new Promise<void>((resolve) => {
      const finish = () => {
        if (this.stopCurrent === stop) this.stopCurrent = null
        resolve()
      }
      const stop = () => {
        source.onended = null
        source.stop()
        finish()
      }
      source.onended = finish
      this.stopCurrent = stop
      source.start()
    })
  }
}

export const audioPlayer = new AudioPlayer()
