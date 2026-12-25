/** Big enough to read small print, and quick to send from a phone */
const MAX_SIDE = 1600

/** Shrinks a photo to a JPEG. Drawing it again also removes hidden details such as the place. */
export async function toSmallJpeg(file: Blob): Promise<Blob> {
  const picture = await createImageBitmap(file)
  const scale = Math.min(1, MAX_SIDE / Math.max(picture.width, picture.height))
  const canvas = document.createElement("canvas")
  canvas.width = Math.max(1, Math.round(picture.width * scale))
  canvas.height = Math.max(1, Math.round(picture.height * scale))
  const context = canvas.getContext("2d")
  if (!context) throw new Error("The photo couldn't be read")
  // Transparent screenshots would turn black
  context.fillStyle = "#fff"
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(picture, 0, 0, canvas.width, canvas.height)
  picture.close()
  const small = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.85)
  )
  if (!small) throw new Error("The photo couldn't be read")
  return small
}
