import { loadImage, toPngFile, wrapText } from "@/lib/canvas"
import type { StoryCard } from "@/pages/paisa-story/lib/story-cards"

const WIDTH = 1080
const HEIGHT = 1920
const MARGIN = 100

/** Writes centred lines from `y` down, and returns where they end. */
function write(context: CanvasRenderingContext2D, text: string, y: number, lineHeight: number) {
  const lines = wrapText(context, text, WIDTH - 2 * MARGIN)
  lines.forEach((line, index) => context.fillText(line, WIDTH / 2, y + index * lineHeight))
  return y + lines.length * lineHeight
}

/** Draws one card as a tall picture for a status or story. The heading lends it its font. */
export async function cardPicture(card: StoryCard, heading: HTMLElement): Promise<File> {
  const canvas = document.createElement("canvas")
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const context = canvas.getContext("2d")
  if (!context) throw new Error("Nothing to draw")

  const sky = context.createLinearGradient(0, 0, 0, HEIGHT)
  sky.addColorStop(0, card.colors[0])
  sky.addColorStop(0.75, card.colors[1])
  sky.addColorStop(1, "#ffffff")
  context.fillStyle = sky
  context.fillRect(0, 0, WIDTH, HEIGHT)

  const serif = getComputedStyle(heading).fontFamily
  const sans = getComputedStyle(document.body).fontFamily
  context.textAlign = "center"
  context.fillStyle = "#1e2033"
  context.font = `500 48px ${sans}`
  let y = write(context, card.label, 300, 64)

  // Long lines get a smaller size, so every card fits
  const size = card.big.length > 90 ? 64 : card.big.length > 30 ? 84 : 132
  context.font = `400 ${size}px ${serif}`
  y = write(context, card.big, y + size + 10, size * 1.3)
  context.font = `400 44px ${sans}`
  write(context, card.small, y + 20, 62)

  if (card.portrait) {
    const image = await loadImage(card.portrait)
    context.drawImage(image, (WIDTH - 860) / 2, HEIGHT - 1010, 860, 860)
  }
  context.fillStyle = "#1e2033"
  context.fillRect(0, HEIGHT - 150, WIDTH, 150)
  context.fillStyle = "#ffffff"
  context.font = `400 52px ${serif}`
  context.fillText("Paisa Vasool", WIDTH / 2, HEIGHT - 80)
  context.font = `400 30px ${sans}`
  context.fillText(window.location.host, WIDTH / 2, HEIGHT - 32)
  return toPngFile(canvas, `paisa-story-${card.id}.png`)
}
