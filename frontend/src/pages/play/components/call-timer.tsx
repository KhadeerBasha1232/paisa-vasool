import { useEffect, useState } from "react"

/** Minutes and seconds since the call began, like any phone shows. */
export function CallTimer() {
  const [seconds, setSeconds] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => setSeconds((current) => current + 1), 1000)
    return () => clearInterval(timer)
  }, [])

  const pad = (value: number) => String(value).padStart(2, "0")
  return (
    <span className="tabular-nums">
      {pad(Math.floor(seconds / 60))}:{pad(seconds % 60)}
    </span>
  )
}
