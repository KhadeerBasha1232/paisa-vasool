import { drawLine, fitFont, glowCanvas, toPngFile, type LineFont } from "@/lib/canvas"

const WIDTH = 1080
const HEIGHT = 1350
const PAPER = { left: 110, right: 970, top: 230, bottom: 1110 }
const INSET = 60
const TEETH = 20

export interface ReceiptPictureText {
  title: string
  /** The two bills: what each is called, and its total */
  bills: [label: string, amount: string][]
  label: string
  amount: string
  /** Such as "−28.9%". Empty when there is nothing to compare with. */
  percent: string
  /** Where the numbers come from, so a sample can't pass for a real saving */
  source: string
  isSaving: boolean
}

/** White paper with a torn lower edge. */
function drawPaper(context: CanvasRenderingContext2D) {
  const { left, right, top, bottom } = PAPER
  const tooth = (right - left) / TEETH
  context.save()
  context.shadowColor = "rgba(30, 32, 51, 0.18)"
  context.shadowBlur = 30
  context.shadowOffsetY = 10
  context.fillStyle = "#ffffff"
  context.beginPath()
  context.moveTo(left, top)
  context.lineTo(right, top)
  context.lineTo(right, bottom)
  for (let index = 0; index < TEETH; index++) {
    context.lineTo(right - tooth * (index + 0.5), bottom + 24)
    context.lineTo(right - tooth * (index + 1), bottom)
  }
  context.closePath()
  context.fill()
  context.restore()
}

function drawDashes(context: CanvasRenderingContext2D, y: number) {
  context.save()
  context.setLineDash([14, 12])
  context.lineWidth = 3
  context.strokeStyle = "rgba(30, 32, 51, 0.25)"
  context.beginPath()
  context.moveTo(PAPER.left + INSET, y)
  context.lineTo(PAPER.right - INSET, y)
  context.stroke()
  context.restore()
}

/** A label on the left and its amount on the right. */
function drawRow(
  context: CanvasRenderingContext2D,
  [label, amount]: [string, string],
  y: number,
  font: LineFont
) {
  const width = PAPER.right - PAPER.left - INSET * 2
  fitFont(context, label, font, width * 0.55)
  context.textAlign = "left"
  context.fillText(label, PAPER.left + INSET, y)
  fitFont(context, amount, { ...font, weight: 600 }, width * 0.42)
  context.textAlign = "right"
  context.fillText(amount, PAPER.right - INSET, y)
}

/** Draws two compared bills as a receipt for sharing. The page heading lends it its font. */
export async function receiptPicture(heading: HTMLElement, text: ReceiptPictureText) {
  const { canvas, context } = glowCanvas(WIDTH, HEIGHT)
  const headingFamily = getComputedStyle(heading).fontFamily
  const bodyFamily = getComputedStyle(document.body).fontFamily
  const inPaper = PAPER.right - PAPER.left - INSET * 2
  const ink = "#1e2033"

  context.fillStyle = ink
  drawLine(context, text.title, 160, { size: 80, weight: 400, family: headingFamily })
  drawPaper(context)

  context.fillStyle = ink
  text.bills.forEach((bill, index) =>
    drawRow(context, bill, 345 + index * 95, { size: 44, weight: 400, family: bodyFamily })
  )
  drawDashes(context, 510)

  drawLine(context, text.label, 610, { size: 48, weight: 500, family: bodyFamily }, inPaper)
  context.fillStyle = text.isSaving ? "#12794a" : ink
  drawLine(context, text.amount, 780, { size: 160, weight: 400, family: headingFamily }, inPaper)
  drawLine(context, text.percent, 875, { size: 56, weight: 600, family: bodyFamily }, inPaper)

  drawDashes(context, 945)
  context.fillStyle = "#5a5f78"
  drawLine(context, text.source, 1035, { size: 36, weight: 400, family: bodyFamily }, inPaper)

  context.fillStyle = ink
  drawLine(context, "Paisa Vasool", 1235, { size: 50, weight: 400, family: headingFamily })
  drawLine(context, window.location.host, 1290, { size: 32, weight: 500, family: bodyFamily })
  return toPngFile(canvas, "paisa-vasool-receipt.png")
}
