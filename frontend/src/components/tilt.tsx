import type { PointerEvent, ReactNode } from "react"

import { cn } from "@/lib/utils"

export interface TiltProps {
  children: ReactNode
  className?: string
}

/** Leans its content towards the mouse. Touch screens keep it flat. */
export function Tilt({ children, className }: TiltProps) {
  const lean = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return
    const box = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - box.left) / box.width - 0.5
    const y = (event.clientY - box.top) / box.height - 0.5
    event.currentTarget.style.setProperty("--tilt-x", `${(-y * 10).toFixed(2)}deg`)
    event.currentTarget.style.setProperty("--tilt-y", `${(x * 10).toFixed(2)}deg`)
  }
  const settle = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.style.removeProperty("--tilt-x")
    event.currentTarget.style.removeProperty("--tilt-y")
  }
  return (
    <div
      onPointerMove={lean}
      onPointerLeave={settle}
      className={cn(
        "transform-[perspective(900px)_rotateX(var(--tilt-x,0deg))_rotateY(var(--tilt-y,0deg))] transition-transform duration-300 ease-out motion-reduce:transform-none",
        className
      )}
    >
      {children}
    </div>
  )
}
