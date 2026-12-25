import { loadImage, toPngFile, wrapText } from "@/lib/canvas"

const WIDTH = 1080
const PANEL = 500
const GAP = 24
const HEADER = 130
const FOOTER = 90
const HEIGHT = HEADER + PANEL * 3 + GAP * 2 + FOOTER
const INK = "#1e2033"
const MAX_LINES = 5

export interface ComicPanel {
  text: string
  /** Address of a character picture, or null when the player is talking */
  portrait: string | null
  colors: [string, string]
  /** A burst in the corner, such as an amount */
  burst: string
  burstColor: string
}

export interface ComicText {
  title: string
  you: string
  panels: ComicPanel[]
}

interface Fonts {
  heading: string
  body: string
}

type Side = "left" | "right"

/** Rays behind the player's winning line. */
function drawRays(context: CanvasRenderingContext2D, x: number, y: number, width: number) {
  context.fillStyle = "rgba(255, 255, 255, 0.22)"
  for (let ray = 0; ray < 18; ray++) {
    const angle = (ray * Math.PI) / 9
    context.beginPath()
    context.moveTo(x + width / 2, y + PANEL * 0.55)
    context.lineTo(
      x + width / 2 + Math.cos(angle) * 1200,
      y + PANEL * 0.55 + Math.sin(angle) * 1200
    )
    context.lineTo(
      x + width / 2 + Math.cos(angle + 0.17) * 1200,
      y + PANEL * 0.55 + Math.sin(angle + 0.17) * 1200
    )
    context.fill()
  }
}

/** A speech bubble that shrinks its words until they fit. */
function drawBubble(
  context: CanvasRenderingContext2D,
  text: string,
  box: { x: number; y: number; width: number; height: number },
  tail: Side,
  fonts: Fonts
) {
  let size = 46
  let lines: string[]
  do {
    context.font = `600 ${size}px ${fonts.body}`
    lines = wrapText(context, text, box.width - 80)
    size -= 2
  } while (lines.length > MAX_LINES && size > 26)
  if (lines.length > MAX_LINES) {
    lines = lines.slice(0, MAX_LINES)
    lines[MAX_LINES - 1] += "…"
  }
  const lineHeight = size * 1.42
  const height = lines.length * lineHeight + 64
  const top = box.y + (box.height - height) / 2
  const tailX = tail === "left" ? box.x : box.x + box.width
  const out = tail === "left" ? -44 : 44

  context.beginPath()
  context.roundRect(box.x, top, box.width, height, 30)
  context.moveTo(tailX, top + height * 0.5)
  context.lineTo(tailX + out, top + height * 0.5 + 46)
  context.lineTo(tailX, top + height * 0.5 + 40)
  context.fillStyle = "#ffffff"
  context.strokeStyle = INK
  context.lineWidth = 6
  context.stroke()
  context.fill()

  context.fillStyle = INK
  context.textAlign = "center"
  context.textBaseline = "middle"
  lines.forEach((line, index) => {
    context.fillText(line, box.x + box.width / 2, top + 32 + lineHeight * (index + 0.5))
  })
  context.textBaseline = "alphabetic"
}

function drawBurst(
  context: CanvasRenderingContext2D,
  { burst, burstColor }: ComicPanel,
  x: number,
  y: number,
  fonts: Fonts
) {
  context.save()
  context.translate(x, y)
  context.rotate(-0.07)
  context.font = `500 56px ${fonts.heading}`
  const width = context.measureText(burst).width / 2 + 46
  context.beginPath()
  for (let point = 0; point < 32; point++) {
    const angle = (point * Math.PI) / 16
    const reach = point % 2 ? 1 : 1.2
    context.lineTo(Math.cos(angle) * width * reach, Math.sin(angle) * 58 * reach)
  }
  context.closePath()
  context.fillStyle = burstColor
  context.strokeStyle = INK
  context.lineWidth = 5
  context.fill()
  context.stroke()
  context.fillStyle = "#ffffff"
  context.textAlign = "center"
  context.textBaseline = "middle"
  context.fillText(burst, 0, 4)
  context.restore()
}

/** Three panels that tell the call's best moment. Drawn here, so nothing leaves the device. */
export async function comicPicture({ title, you, panels }: ComicText, fonts: Fonts): Promise<File> {
  const canvas = document.createElement("canvas")
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const context = canvas.getContext("2d")
  if (!context) throw new Error("Nothing to draw on")
  const portraits = await Promise.all(
    panels.map(({ portrait }) => (portrait ? loadImage(portrait) : null))
  )
  await document.fonts.ready

  context.fillStyle = "#fffdf8"
  context.fillRect(0, 0, WIDTH, HEIGHT)
  context.fillStyle = INK
  context.textAlign = "center"
  let titleSize = 66
  do {
    context.font = `400 ${titleSize}px ${fonts.heading}`
    titleSize -= 2
  } while (context.measureText(title).width > WIDTH - 80)
  context.fillText(title, WIDTH / 2, 90)

  panels.forEach((panel, index) => {
    const x = 30
    const y = HEADER + index * (PANEL + GAP)
    const width = WIDTH - 60
    const portrait = portraits[index]
    context.save()
    context.beginPath()
    context.roundRect(x, y, width, PANEL, 18)
    context.clip()
    const fill = context.createLinearGradient(x, y, x + width, y + PANEL)
    fill.addColorStop(0, panel.colors[0])
    fill.addColorStop(1, panel.colors[1])
    context.fillStyle = fill
    context.fillRect(x, y, width, PANEL)
    if (portrait) {
      const size = PANEL * 0.96
      const left = index === 0 ? x - 20 : x + width - size + 20
      context.drawImage(portrait, left, y + PANEL - size, size, size)
      const side: Side = index === 0 ? "left" : "right"
      const bubble = { x: index === 0 ? x + 470 : x + 40, y: y + 20, width: 510, height: 330 }
      drawBubble(context, panel.text, bubble, side, fonts)
      drawBurst(context, panel, bubble.x + bubble.width / 2, y + PANEL - 78, fonts)
    } else {
      drawRays(context, x, y, width)
      const bubble = { x: x + 90, y: y + 40, width: width - 220, height: 310 }
      drawBubble(context, panel.text, bubble, "right", fonts)
      context.fillStyle = INK
      context.textAlign = "right"
      context.font = `700 38px ${fonts.body}`
      context.fillText(you, x + width - 36, y + PANEL - 150)
      drawBurst(context, panel, x + width / 2, y + PANEL - 78, fonts)
    }
    context.restore()
    context.beginPath()
    context.roundRect(x, y, width, PANEL, 18)
    context.strokeStyle = INK
    context.lineWidth = 8
    context.stroke()
  })

  context.fillStyle = INK
  context.textAlign = "center"
  context.font = `400 40px ${fonts.heading}`
  context.fillText(`Paisa Vasool · ${window.location.host}`, WIDTH / 2, HEIGHT - 32)
  return toPngFile(canvas, "paisa-vasool-comic.png")
}
