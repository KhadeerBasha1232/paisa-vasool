import { useEffect } from "react"
import { RiMicFill } from "@remixicon/react"

import { cn } from "@/lib/utils"

export interface TalkButtonProps {
  label: string
  recording: boolean
  disabled: boolean
  onStart: () => void
  /** Left out when one tap starts and the turn ends by itself */
  onStop?: () => void
}

/** Hold with a finger, a mouse or the space bar, or tap once in hands-free. */
export function TalkButton({ label, recording, disabled, onStart, onStop }: TalkButtonProps) {
  useEffect(() => {
    const isSpace = (event: KeyboardEvent) =>
      event.code === "Space" && !(event.target instanceof HTMLTextAreaElement)
    const down = (event: KeyboardEvent) => {
      if (!isSpace(event)) return
      event.preventDefault()
      if (!event.repeat && !disabled) onStart()
    }
    const up = (event: KeyboardEvent) => {
      if (!isSpace(event)) return
      event.preventDefault()
      if (recording) onStop?.()
    }
    window.addEventListener("keydown", down)
    window.addEventListener("keyup", up)
    return () => {
      window.removeEventListener("keydown", down)
      window.removeEventListener("keyup", up)
    }
  }, [disabled, onStart, onStop, recording])

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        aria-label={label}
        disabled={disabled}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId)
          onStart()
        }}
        onPointerUp={onStop}
        onPointerCancel={onStop}
        onContextMenu={(event) => event.preventDefault()}
        className={cn(
          "grid size-24 touch-none place-items-center rounded-full bg-linear-to-b from-[#3a3f5c] to-[#1e2033] text-white shadow-sm transition-all duration-200 outline-none select-none hover:scale-105 hover:brightness-125 focus-visible:ring-4 focus-visible:ring-ring/60 active:scale-95 disabled:opacity-40",
          recording && "scale-110 from-saffron to-[#e85d00] hover:scale-110 active:scale-110"
        )}
      >
        <RiMicFill className="size-10" />
      </button>
      <span className="text-sm font-medium select-none">{label}</span>
    </div>
  )
}
