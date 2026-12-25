import { useEffect, useRef, useState } from "react"

const DURATION_MS = 900

/** Rolls smoothly from the last value to the new one. */
export function useCountUp(target: number, from = target) {
  const [value, setValue] = useState(from)
  const shown = useRef(from)

  useEffect(() => {
    const start = shown.current
    if (start === target) return
    const startedAt = performance.now()
    let frame = 0
    const step = (now: number) => {
      const progress = Math.min(1, Math.max(0, (now - startedAt) / DURATION_MS))
      const eased = 1 - (1 - progress) ** 3
      shown.current = Math.round(start + (target - start) * eased)
      setValue(shown.current)
      if (progress < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [target])

  return value
}
