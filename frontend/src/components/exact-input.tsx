import { useState } from "react"

import { Input } from "@/components/ui/input"
import { parseRupees } from "@/lib/paise"
import { cn } from "@/lib/utils"

export interface ExactInputProps {
  id?: string
  label?: string
  value: number | null
  onChange: (value: number | null) => void
  className?: string
}

const formatter = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 })
const show = (value: number | null) => (value === null ? "" : formatter.format(value))

/** An amount from a real bill. Unlike practice amounts, it keeps the paise. */
export function ExactInput({ id, label, value, onChange, className }: ExactInputProps) {
  const [text, setText] = useState(show(value))
  const [known, setKnown] = useState(value)
  // Someone else changed it, such as a spoken correction
  if (value !== known) {
    setKnown(value)
    setText(show(value))
  }
  return (
    <span className={cn("relative block", className)}>
      <span className="absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground">₹</span>
      <Input
        id={id}
        aria-label={label}
        aria-invalid={text !== "" && parseRupees(text) === null}
        inputMode="decimal"
        autoComplete="off"
        value={text}
        onChange={(event) => {
          const next = event.target.value
          const amount = parseRupees(next)
          setText(next)
          setKnown(amount)
          onChange(amount)
        }}
        onBlur={() => {
          if (value !== null) setText(show(value))
        }}
        className="h-11 ps-8 text-base tabular-nums"
      />
    </span>
  )
}
