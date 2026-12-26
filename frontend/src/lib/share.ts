/** Opens WhatsApp with the text ready. The person still chooses who gets it. */
export function whatsAppLink(text: string) {
  return `https://wa.me/?text=${encodeURIComponent(text)}`
}

/**
 * Opens the share sheet, or copies the text where there is none. Says which one happened.
 * A picture goes along where the device can share one, and many computers can't.
 */
export async function shareText(
  text: string,
  picture?: File | null
): Promise<"shared" | "copied" | "closed"> {
  if (!navigator.share) {
    await navigator.clipboard.writeText(text)
    return "copied"
  }
  const files = picture ? [picture] : []
  const withPicture = files.length > 0 && navigator.canShare?.({ files })
  try {
    await navigator.share(withPicture ? { text, files } : { text })
    return "shared"
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") return "closed"
    throw error
  }
}

/** Saves a file made in the browser. */
export function downloadFile(file: Blob, name: string) {
  const link = document.createElement("a")
  link.href = URL.createObjectURL(file)
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000)
}
