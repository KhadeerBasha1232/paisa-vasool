import { useRef } from "react"
import { RiCameraLine, RiLoader4Line } from "@remixicon/react"

import { PillButton } from "@/components/pill-button"
import { cn } from "@/lib/utils"

export interface PhotoButtonProps {
  label: string
  busy?: boolean
  onPhoto: (photo: File) => void
  className?: string
}

/** Opens the camera or the gallery. */
export function PhotoButton({ label, busy = false, onPhoto, className }: PhotoButtonProps) {
  const input = useRef<HTMLInputElement>(null)
  const Icon = busy ? RiLoader4Line : RiCameraLine
  return (
    <>
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        aria-label={label}
        onChange={(event) => {
          const photo = event.target.files?.[0]
          // Lets the same photo be chosen again
          event.target.value = ""
          if (photo) onPhoto(photo)
        }}
      />
      <PillButton
        type="button"
        tone="light"
        disabled={busy}
        onClick={() => input.current?.click()}
        className={className}
      >
        <Icon className={cn(busy && "animate-spin")} /> {label}
      </PillButton>
    </>
  )
}
