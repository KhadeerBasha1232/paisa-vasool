import {
  CanvasTexture,
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  RGBAFormat,
  SRGBColorSpace,
} from "three"

/** A coin's metals and words. */
export interface CoinDesign {
  value: string
  english: string
  hindi: string
  ring: Metal
  centre: Metal
  /** Two metals pressed together, like the ₹10 and ₹20 */
  twoMetals: boolean
  /** Twelve soft sides, like the ₹20 */
  twelveSided: boolean
}

type Metal = readonly [red: number, green: number, blue: number]

const BRASS: Metal = [196, 150, 84]
const SILVER: Metal = [190, 187, 180]
const STEEL: Metal = [186, 189, 193]

export const designs: Record<string, CoinDesign> = {
  two: {
    value: "2",
    english: "TWO RUPEES",
    hindi: "दो रुपये",
    ring: STEEL,
    centre: STEEL,
    twoMetals: false,
    twelveSided: false,
  },
  five: {
    value: "5",
    english: "FIVE RUPEES",
    hindi: "पाँच रुपये",
    ring: BRASS,
    centre: BRASS,
    twoMetals: false,
    twelveSided: false,
  },
  ten: {
    value: "10",
    english: "TEN RUPEES",
    hindi: "दस रुपये",
    ring: BRASS,
    centre: SILVER,
    twoMetals: true,
    twelveSided: false,
  },
  twenty: {
    value: "20",
    english: "TWENTY RUPEES",
    hindi: "बीस रुपये",
    ring: SILVER,
    centre: BRASS,
    twoMetals: true,
    twelveSided: true,
  },
}

const SIZE = 512
const MIDDLE = SIZE / 2
/** Where the two metals meet */
const JOIN = 158
const YEAR = "2026"

/** Letters as they are drawn, so Hindi vowel signs stay on their consonants. */
const letters = (text: string) =>
  "Segmenter" in Intl
    ? [...new Intl.Segmenter("hi").segment(text)].map(({ segment }) => segment)
    : [...text]

/** Writes along a circle. Angles are in degrees, clockwise from the top. */
function writeOnCircle(
  pen: CanvasRenderingContext2D,
  text: string,
  radius: number,
  centre: number,
  gap: number,
  below = false
) {
  const parts = letters(text)
  const widths = parts.map((part) => pen.measureText(part).width + gap)
  const total = widths.reduce((sum, width) => sum + width, 0)
  const turn = below ? -1 : 1
  let along = -total / 2
  parts.forEach((part, index) => {
    const angle = (centre * Math.PI) / 180 + (turn * (along + widths[index] / 2)) / radius
    pen.save()
    pen.translate(MIDDLE + radius * Math.sin(angle), MIDDLE - radius * Math.cos(angle))
    pen.rotate(below ? angle + Math.PI : angle)
    pen.fillText(part, 0, 0)
    pen.restore()
    along += widths[index]
  })
}

/** A curved stem with leaves down the left side: our own ornament. */
function drawSprig(pen: CanvasRenderingContext2D, radius: number) {
  const at = (degrees: number, distance: number): [number, number] => {
    const angle = (degrees * Math.PI) / 180
    return [MIDDLE + distance * Math.sin(angle), MIDDLE - distance * Math.cos(angle)]
  }
  pen.lineWidth = 4
  pen.beginPath()
  pen.arc(MIDDLE, MIDDLE, radius, Math.PI * 0.66, Math.PI * 1.36)
  pen.stroke()
  for (let index = 0; index < 8; index++) {
    const [x, y] = at(218 + index * 15, radius - (index % 2 ? 11 : -11))
    pen.save()
    pen.translate(x, y)
    pen.rotate(((218 + index * 15 + (index % 2 ? 118 : 62)) * Math.PI) / 180)
    pen.beginPath()
    pen.moveTo(-15, 0)
    pen.quadraticCurveTo(-2, -11, 16, 0)
    pen.quadraticCurveTo(-2, 11, -15, 0)
    pen.fill()
    pen.restore()
  }
}

/** The coin's height, drawn in greys: white stands up, black is pressed in. */
function drawRelief({ value, english, hindi, twoMetals }: CoinDesign) {
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = SIZE
  const pen = canvas.getContext("2d", { willReadFrequently: true })!
  pen.fillStyle = "#606060"
  pen.fillRect(0, 0, SIZE, SIZE)
  pen.filter = "blur(1.1px)"
  pen.textAlign = "center"
  pen.textBaseline = "middle"
  if (twoMetals) {
    pen.strokeStyle = "#1c1c1c"
    pen.lineWidth = 3
    pen.beginPath()
    pen.arc(MIDDLE, MIDDLE, JOIN, 0, Math.PI * 2)
    pen.stroke()
  }
  pen.fillStyle = pen.strokeStyle = "#e4e4e4"
  drawSprig(pen, twoMetals ? 124 : 172)
  const wide = value.length > 1
  pen.font = `700 ${wide ? 178 : 236}px "Times New Roman", serif`
  pen.fillText(value, MIDDLE + 18, MIDDLE + (wide ? 46 : 50))
  pen.font = "800 104px 'Figtree Variable', sans-serif"
  pen.fillText("₹", MIDDLE + 18, MIDDLE - 82)
  pen.font = "700 35px 'Figtree Variable', sans-serif"
  writeOnCircle(pen, english, 202, twoMetals ? 160 : 150, 3, true)
  pen.font = "700 37px 'Noto Sans Devanagari Variable', sans-serif"
  writeOnCircle(pen, hindi, 200, 52, 0)
  pen.font = "600 24px 'Figtree Variable', sans-serif"
  pen.fillText(YEAR, MIDDLE - 202, MIDDLE)
  // The raised rim
  pen.lineWidth = 14
  pen.beginPath()
  pen.arc(MIDDLE, MIDDLE, 243, 0, Math.PI * 2)
  pen.stroke()
  return pen
}

/** The same picture out of focus, to find the dirt that settles beside raised parts. */
function soften(source: HTMLCanvasElement) {
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = SIZE
  const pen = canvas.getContext("2d", { willReadFrequently: true })!
  pen.filter = "blur(7px)"
  pen.drawImage(source, 0, 0)
  return pen
}

/** A repeatable random number from 0 to 1, so every visit shows the same coins. */
const speckle = (index: number) => {
  const wave = Math.sin(index * 12.9898) * 43758.5453
  return wave - Math.floor(wave)
}

export interface CoinFace {
  map: CanvasTexture
  normalMap: DataTexture
  roughnessMap: DataTexture
}

/** Turns a design into struck metal: colour, relief and how worn each part is. */
export function coinFace(design: CoinDesign): CoinFace {
  const relief = drawRelief(design)
  const height = relief.getImageData(0, 0, SIZE, SIZE).data
  const around = soften(relief.canvas).getImageData(0, 0, SIZE, SIZE).data
  const colour = relief.createImageData(SIZE, SIZE)
  const normals = new Uint8Array(SIZE * SIZE * 4)
  const wear = new Uint8Array(SIZE * SIZE * 4)
  const read = (x: number, y: number) =>
    height[(Math.min(SIZE - 1, Math.max(0, y)) * SIZE + Math.min(SIZE - 1, Math.max(0, x))) * 4]

  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const pixel = y * SIZE + x
      const from = pixel * 4
      // Textures made from data start at the bottom, pictures at the top
      const to = ((SIZE - 1 - y) * SIZE + x) * 4
      const right = (read(x - 1, y) - read(x + 1, y)) / 26
      const up = (read(x, y + 1) - read(x, y - 1)) / 26
      const length = Math.hypot(right, up, 1)
      normals[to] = 127.5 + (127.5 * right) / length
      normals[to + 1] = 127.5 + (127.5 * up) / length
      normals[to + 2] = 127.5 + 127.5 / length
      normals[to + 3] = 255

      const distance = Math.hypot(x - MIDDLE, y - MIDDLE)
      const metal = design.twoMetals && distance < JOIN ? design.centre : design.ring
      const hidden = Math.max(0, around[from] - height[from]) / 90
      const grain = speckle(pixel)
      const shade = Math.max(0.28, 1 - hidden * 1.05) * (0.97 + grain * 0.05)
      for (let part = 0; part < 3; part++) colour.data[from + part] = metal[part] * shade
      colour.data[from + 3] = 255

      // Raised parts are rubbed smooth by many hands
      const raised = height[from] / 255
      wear[to + 1] = 255 * Math.min(1, 0.5 - raised * 0.24 + hidden * 0.3 + grain * 0.05)
      wear[to + 3] = 255
    }
  }

  relief.putImageData(colour, 0, 0)
  const map = new CanvasTexture(relief.canvas)
  map.colorSpace = SRGBColorSpace
  const normalMap = new DataTexture(normals, SIZE, SIZE, RGBAFormat)
  const roughnessMap = new DataTexture(wear, SIZE, SIZE, RGBAFormat)
  for (const texture of [map, normalMap, roughnessMap]) {
    texture.anisotropy = 8
    texture.generateMipmaps = true
    texture.minFilter = LinearMipmapLinearFilter
    texture.magFilter = LinearFilter
    texture.needsUpdate = true
  }
  return { map, normalMap, roughnessMap }
}
