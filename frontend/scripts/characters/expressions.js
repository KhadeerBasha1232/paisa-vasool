// Every picture a character needs: five moods, each with the mouth closed, half open and open,
// and one with the eyes shut for blinking.

const moods = {
  warm: { uBrowIn: 0.1, uBrowOut: 0.1, uLid: 0.86, uSquint: 0.4, uSmile: 0.5, uFlush: 0, uTurn: [0.02, 0.1, 0.03] },
  happy: { uBrowIn: 0.35, uBrowOut: 0.45, uLid: 0.72, uSquint: 0.85, uSmile: 1.25, uFlush: 0.12, uTurn: [-0.03, 0.12, 0.06] },
  hurt: { uBrowIn: 1, uBrowOut: -0.45, uLid: 0.76, uSquint: 0.25, uSmile: -0.75, uFlush: 0.15, uTurn: [0.08, 0.1, -0.06] },
  annoyed: { uBrowIn: -0.55, uBrowOut: 0.35, uLid: 0.62, uSquint: 0.45, uSmile: -0.4, uFlush: 0.25, uTurn: [0.03, 0.16, -0.04] },
  angry: { uBrowIn: -1, uBrowOut: 0.25, uLid: 0.84, uSquint: 0.55, uSmile: -0.8, uFlush: 1, uTurn: [0.07, 0.05, 0] },
}

const mouths = [
  { uOpen: 0, uPucker: 0 },
  { uOpen: 0.42, uPucker: 0.25 },
  { uOpen: 1, uPucker: 0.05 },
]

export const frames = {}
for (const [mood, face] of Object.entries(moods)) {
  mouths.forEach((mouth, index) => {
    const smile = face.uSmile * (1 - 0.35 * mouth.uOpen)
    // A happy face shows its teeth even between words
    const uOpen = Math.max(mouth.uOpen, mood === "happy" ? 0.32 : 0)
    frames[`${mood}-${index}`] = { uGaze: [0, 0], ...face, ...mouth, uOpen, uSmile: smile }
  })
  frames[`${mood}-blink`] = { ...frames[`${mood}-0`], uLid: -0.42, uSquint: 0.6 }
}
