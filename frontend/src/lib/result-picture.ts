const WIDTH = 1080
const HEIGHT = 1350

export interface ResultPictureText {
  title: string
  amount: string
  summary: string
  /** From 0 to 3 */
  stars: number
}

function loadImage(url: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error("The portrait couldn't be drawn"))
    image.src = url
  })
}

/** Turns the portrait on the page into an image that a canvas can draw. */
async function drawPortrait(context: CanvasRenderingContext2D, svg: SVGSVGElement, y: number) {
  const size = 440
  const copy = svg.cloneNode(true) as SVGSVGElement
  copy.setAttribute("xmlns", "http://www.w3.org/2000/svg")
  copy.setAttribute("width", String(size))
  copy.setAttribute("height", String(size))
  copy.removeAttribute("class")
  const source = new XMLSerializer().serializeToString(copy)
  const image = await loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`)
  const left = (WIDTH - size) / 2

  context.save()
  context.beginPath()
  context.arc(WIDTH / 2, y + size / 2, size / 2, 0, Math.PI * 2)
  context.clip()
  context.drawImage(image, left, y, size, size)
  context.restore()
  context.beginPath()
  context.arc(WIDTH / 2, y + size / 2, size / 2, 0, Math.PI * 2)
  context.lineWidth = 12
  context.strokeStyle = "rgba(255, 255, 255, 0.75)"
  context.stroke()
}

function drawStar(context: CanvasRenderingContext2D, x: number, y: number, radius: number) {
  context.beginPath()
  for (let point = 0; point < 10; point++) {
    const angle = (point * Math.PI) / 5 - Math.PI / 2
    const distance = point % 2 ? radius * 0.45 : radius
    context.lineTo(x + Math.cos(angle) * distance, y + Math.sin(angle) * distance)
  }
  context.closePath()
  context.fill()
}

/** Writes centred text, making it smaller until it fits on one line. */
function drawLine(context: CanvasRenderingContext2D, text: string, y: number, font: LineFont) {
  let size = font.size
  do {
    context.font = `${font.weight} ${size}px ${font.family}`
    size -= 2
  } while (context.measureText(text).width > WIDTH - 140 && size > 20)
  context.fillText(text, WIDTH / 2, y)
}

interface LineFont {
  size: number
  weight: number
  family: string
}

/** Draws a finished result as a picture for sharing. `header` holds the portrait and heading. */
export async function resultPicture(header: HTMLElement, text: ResultPictureText): Promise<File> {
  const svg = header.querySelector("svg")
  const heading = header.querySelector("h1")
  const canvas = document.createElement("canvas")
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const context = canvas.getContext("2d")
  if (!svg || !heading || !context) throw new Error("Nothing to draw")

  context.fillStyle = "#ffffff"
  context.fillRect(0, 0, WIDTH, HEIGHT)
  const glow = context.createRadialGradient(WIDTH / 2, -80, 0, WIDTH / 2, -80, 1000)
  glow.addColorStop(0, "#ff7a1a")
  glow.addColorStop(0.35, "#ff9d57")
  glow.addColorStop(0.7, "#bcc7ff")
  glow.addColorStop(1, "rgba(255, 255, 255, 0)")
  context.fillStyle = glow
  context.fillRect(0, 0, WIDTH, HEIGHT)

  await drawPortrait(context, svg, 130)
  for (let star = 0; star < 3; star++) {
    context.fillStyle = star < text.stars ? "#e59a0c" : "rgba(30, 32, 51, 0.15)"
    drawStar(context, WIDTH / 2 + (star - 1) * 120, 665, 50)
  }

  const headingFamily = getComputedStyle(heading).fontFamily
  const bodyFamily = getComputedStyle(document.body).fontFamily
  context.textAlign = "center"
  context.fillStyle = "#1e2033"
  drawLine(context, text.title, 830, { size: 84, weight: 400, family: headingFamily })
  drawLine(context, text.amount, 1000, { size: 150, weight: 400, family: headingFamily })
  drawLine(context, text.summary, 1090, { size: 42, weight: 400, family: bodyFamily })
  drawLine(context, "Paisa Vasool", 1230, { size: 50, weight: 400, family: headingFamily })
  drawLine(context, window.location.host, 1285, { size: 32, weight: 500, family: bodyFamily })

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"))
  if (!blob) throw new Error("The picture couldn't be made")
  return new File([blob], "paisa-vasool.png", { type: "image/png" })
}
