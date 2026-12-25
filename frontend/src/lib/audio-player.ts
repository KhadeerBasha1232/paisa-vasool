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
    const bytes = Uint8Array.from(atob(data), (char) => char.charCodeAt(0))
    await this.playBuffer(await this.requireContext().decodeAudioData(bytes.buffer))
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

  private load(url: string) {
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
