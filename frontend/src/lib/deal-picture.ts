import { drawLine, fitFont, glowCanvas, toPngFile, wrapText } from "@/lib/canvas"

const WIDTH = 1080
const SIDE = 90
const ROW_TOP = 330
const LINE = 62

export interface DealRow {
  /** In both languages */
  label: string
  value: string
}

/** Draws what two people agreed on, with every label in both languages. */
export async function dealPicture(
  heading: HTMLElement,
  { title, rows, note }: { title: string; rows: DealRow[]; note: string }
) {
  const headingFamily = getComputedStyle(heading).fontFamily
  const bodyFamily = getComputedStyle(document.body).fontFamily
  const wide = WIDTH - SIDE * 2
  const valueFont = `600 48px ${bodyFamily}`

  const measure = document.createElement("canvas").getContext("2d")
  if (!measure) throw new Error("Nothing to draw")
  measure.font = valueFont
  const wrapped = rows.map((row) => ({ ...row, lines: wrapText(measure, row.value, wide) }))
  const height =
    ROW_TOP + wrapped.reduce((sum, { lines }) => sum + 95 + lines.length * LINE, 0) + 210

  const { canvas, context } = glowCanvas(WIDTH, height)
  const ink = "#1e2033"
  context.fillStyle = ink
  drawLine(context, title, 190, { size: 76, weight: 400, family: headingFamily })
  let y = ROW_TOP
  context.textAlign = "left"
  for (const { label, lines } of wrapped) {
    context.fillStyle = "#5a5f78"
    fitFont(context, label, { size: 34, weight: 500, family: bodyFamily }, wide)
    context.fillText(label, SIDE, y)
    context.fillStyle = ink
    context.font = valueFont
    lines.forEach((line, index) => context.fillText(line, SIDE, y + 60 + index * LINE))
    y += 95 + lines.length * LINE
  }
  context.fillStyle = "#5a5f78"
  drawLine(context, note, height - 130, { size: 32, weight: 400, family: bodyFamily })
  context.fillStyle = ink
  drawLine(context, "Paisa Vasool", height - 60, { size: 44, weight: 400, family: headingFamily })
  return toPngFile(canvas, "paisa-vasool-deal.png")
}
