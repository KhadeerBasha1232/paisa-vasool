import { useId } from "react"

import { ExactInput } from "@/components/exact-input"
import { Label } from "@/components/ui/label"

export interface AmountFieldProps {
  label: string
  value: number | null
  onChange: (value: number | null) => void
}

/** An amount in rupees with its label. Empty means not known, which isn't the same as ₹0. */
export function AmountField({ label, value, onChange }: AmountFieldProps) {
  const id = useId()
  return (
    <div className="flex min-w-0 flex-col justify-end gap-2">
      <Label htmlFor={id} className="leading-snug">
        {label}
      </Label>
      <ExactInput id={id} value={value} onChange={onChange} />
    </div>
  )
}
