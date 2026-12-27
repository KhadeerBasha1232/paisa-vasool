import { useEffect, useRef, useState, type PointerEvent } from "react"
import { RiArrowGoBackLine, RiArrowRightLine } from "@remixicon/react"

import { PillButton } from "@/components/pill-button"
import { useLanguage } from "@/hooks/use-language"

type Box = [x: number, y: number, width: number, height: number]

/** Smaller than this is a tap, not a box */
const MIN_SIDE = 8

export interface RedactPhotoProps {
  photo: Blob
  onDone: (covered: Blob) => void
  onCancel: () => void
}

/** Draws black boxes into the photo itself, so what is under them never leaves the device. */
export function RedactPhoto({ photo, onDone, onCancel }: RedactPhotoProps) {
  const { t } = useLanguage()
  const canvas = useRef<HTMLCanvasElement>(null)
  const picture = useRef<ImageBitmap | null>(null)
  const start = useRef<[number, number] | null>(null)
  const [boxes, setBoxes] = useState<Box[]>([])
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let left = false
    void createImageBitmap(photo).then((bitmap) => {
      if (left || !canvas.current) return bitmap.close()
      picture.current = bitmap
      canvas.current.width = bitmap.width
      canvas.current.height = bitmap.height
      setReady(true)
    }, onCancel)
    return () => {
      left = true
      picture.current?.close()
      picture.current = null
    }
    // A new photo gets a new component, so this runs once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [photo])

  function paint(extra?: Box) {
    const context = canvas.current?.getContext("2d")
    if (!context || !picture.current) return
    context.drawImage(picture.current, 0, 0)
    context.fillStyle = "#000"
    for (const box of extra ? [...boxes, extra] : boxes) context.fillRect(...box)
  }
  useEffect(() => {
    if (ready) paint()
  })

  function place(event: PointerEvent<HTMLCanvasElement>): [number, number] {
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect()
    const { width: wide, height: high } = event.currentTarget
    return [((event.clientX - left) / width) * wide, ((event.clientY - top) / height) * high]
  }
  function boxTo([x, y]: [number, number]): Box {
    const [fromX, fromY] = start.current ?? [x, y]
    return [Math.min(x, fromX), Math.min(y, fromY), Math.abs(x - fromX), Math.abs(y - fromY)]
  }

  return (
    <section className="flex w-full animate-rise-in flex-col gap-3 rounded-xl border p-4">
      <h3 className="font-semibold">{t("redactTitle")}</h3>
      <p className="text-sm leading-relaxed text-muted-foreground">{t("redactText")}</p>
      <canvas
        ref={canvas}
        className="mx-auto max-h-[60svh] max-w-full cursor-crosshair touch-none rounded-lg border"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId)
          start.current = place(event)
        }}
        onPointerMove={(event) => {
          if (start.current) paint(boxTo(place(event)))
        }}
        onPointerUp={(event) => {
          const box = boxTo(place(event))
          start.current = null
          if (box[2] > MIN_SIDE && box[3] > MIN_SIDE) setBoxes([...boxes, box])
          else paint()
        }}
        onPointerCancel={() => {
          start.current = null
          paint()
        }}
      />
      <div className="flex flex-wrap gap-3">
        <PillButton
          className="h-auto min-h-12 py-2"
          disabled={!ready}
          onClick={() =>
            canvas.current?.toBlob((covered) => covered && onDone(covered), "image/jpeg", 0.88)
          }
        >
          {t("redactSend")} <RiArrowRightLine />
        </PillButton>
        {boxes.length > 0 && (
          <PillButton
            tone="light"
            className="h-auto min-h-12 py-2"
            onClick={() => setBoxes(boxes.slice(0, -1))}
          >
            <RiArrowGoBackLine /> {t("undo")}
          </PillButton>
        )}
        <PillButton tone="light" className="h-auto min-h-12 py-2" onClick={onCancel}>
          {t("back")}
        </PillButton>
      </div>
    </section>
  )
}
