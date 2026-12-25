import { useEffect, useRef, useState } from "react"

import { cn } from "@/lib/utils"

export interface HeroCoinsProps {
  className?: string
}

/** 3D rupee coins around the edges of the hero card. The 3D code loads after the page is ready. */
export function HeroCoins({ className }: HeroCoinsProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let stop: (() => void) | undefined
    let left = false
    const saveData = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData
    if (saveData) return
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    import("@/pages/landing/lib/coin-scene")
      .then(({ startCoins }) => {
        if (left || !canvas.current) return
        stop = startCoins(canvas.current, still)
        setReady(true)
      })
      // The coins are decoration, so without WebGL the page is simply plainer
      .catch(() => {})
    return () => {
      left = true
      stop?.()
    }
  }, [])

  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      className={cn(
        "pointer-events-none transition-opacity duration-1000",
        ready ? "opacity-100" : "opacity-0",
        className
      )}
    />
  )
}
