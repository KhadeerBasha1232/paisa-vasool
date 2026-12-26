/** Drawing helpers shared by the pictures players can save. */

export function loadImage(url: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error("The picture couldn't be loaded"))
    image.src = url
  })
}

/** Splits text into lines that fit, measured with the font that is already set. */
export function wrapText(context: CanvasRenderingContext2D, text: string, width: number) {
  const lines: string[] = []
  let line = ""
  for (const word of text.split(/\s+/)) {
    const longer = line ? `${line} ${word}` : word
    if (line && context.measureText(longer).width > width) {
      lines.push(line)
      line = word
    } else {
      line = longer
    }
  }
  return line ? [...lines, line] : lines
}

export interface LineFont {
  size: number
  weight: number
  family: string
}

/** Sets the font, making it smaller until the text fits on one line. */
export function fitFont(
  context: CanvasRenderingContext2D,
  text: string,
  font: LineFont,
  width: number
) {
  let size = font.size
  do {
    context.font = `${font.weight} ${size}px ${font.family}`
    size -= 2
  } while (context.measureText(text).width > width && size > 20)
}

/** Writes one line in the middle of the picture. */
export function drawLine(
  context: CanvasRenderingContext2D,
  text: string,
  y: number,
  font: LineFont,
  width = context.canvas.width - 140
) {
  fitFont(context, text, font, width)
  context.textAlign = "center"
  context.fillText(text, context.canvas.width / 2, y)
}

/** A white picture with our saffron-to-periwinkle glow at the top. */
export function glowCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext("2d")
  if (!context) throw new Error("Nothing to draw")

  context.fillStyle = "#ffffff"
  context.fillRect(0, 0, width, height)
  const glow = context.createRadialGradient(width / 2, -80, 0, width / 2, -80, 1000)
  glow.addColorStop(0, "#ff7a1a")
  glow.addColorStop(0.35, "#ff9d57")
  glow.addColorStop(0.7, "#bcc7ff")
  glow.addColorStop(1, "rgba(255, 255, 255, 0)")
  context.fillStyle = glow
  context.fillRect(0, 0, width, height)
  return { canvas, context }
}

export async function toPngFile(canvas: HTMLCanvasElement, name: string) {
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"))
  if (!blob) throw new Error("The picture couldn't be made")
  return new File([blob], name, { type: "image/png" })
}
