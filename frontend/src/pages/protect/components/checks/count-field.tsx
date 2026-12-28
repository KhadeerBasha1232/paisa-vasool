import { useId } from "react"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export interface CountFieldProps {
  label: string
  value: number | null
  onChange: (value: number | null) => void
  max?: number
}

/** A whole number, such as days, people or grams. */
export function CountField({ label, value, onChange, max = 99_999 }: CountFieldProps) {
  const id = useId()
  return (
    <div className="flex min-w-0 flex-col justify-end gap-2">
      <Label htmlFor={id} className="leading-snug">
        {label}
      </Label>
      <Input
        id={id}
        inputMode="numeric"
        autoComplete="off"
        value={value ?? ""}
        className="h-11 text-base tabular-nums"
        onChange={(event) => {
          const digits = event.target.value.replace(/\D/g, "").slice(0, 6)
          onChange(digits ? Math.min(max, Number(digits)) : null)
        }}
      />
    </div>
  )
}
