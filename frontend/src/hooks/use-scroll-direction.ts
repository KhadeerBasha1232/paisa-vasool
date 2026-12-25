import { useEffect, useState } from "react"

/** Small movements, such as a phone's bounce, don't count as a change of direction */
const MIN_MOVE = 8
const TOP = 24

/** Whether the page has left the top, and whether it is being scrolled down. */
export function useScrollDirection() {
  const [state, setState] = useState({ scrolled: false, down: false })

  useEffect(() => {
    let last = window.scrollY
    const update = () => {
      const now = window.scrollY
      const scrolled = now > TOP
      if (scrolled && Math.abs(now - last) < MIN_MOVE) return
      const down = scrolled && now > last
      last = now
      setState((current) =>
        current.scrolled === scrolled && current.down === down ? current : { scrolled, down }
      )
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    return () => window.removeEventListener("scroll", update)
  }, [])

  return state
}
