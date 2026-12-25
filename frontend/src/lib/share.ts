/** Opens WhatsApp with the text ready. The person still chooses who gets it. */
export function whatsAppLink(text: string) {
  return `https://wa.me/?text=${encodeURIComponent(text)}`
}

/** Opens the share sheet, or copies where there is none. Says which one happened. */
export async function shareText(text: string): Promise<"shared" | "copied" | "closed"> {
  if (!navigator.share) {
    await navigator.clipboard.writeText(text)
    return "copied"
  }
  try {
    await navigator.share({ text })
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
