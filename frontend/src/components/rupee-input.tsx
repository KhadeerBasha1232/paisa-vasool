import { Input } from "@/components/ui/input"

export interface RupeeInputProps {
  id: string
  value: number | null
  onChange: (value: number | null) => void
}

const formatter = new Intl.NumberFormat("en-IN")
/** The same limit as the backend, ₹10 crore */
const MAX_DIGITS = 9

/** An amount in rupees, with commas added while it is typed. */
export function RupeeInput({ id, value, onChange }: RupeeInputProps) {
  return (
    <span className="relative block">
      <span className="absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground">₹</span>
      <Input
        id={id}
        inputMode="numeric"
        autoComplete="off"
        value={value === null ? "" : formatter.format(value)}
        onChange={(event) => {
          const digits = event.target.value.replace(/\D/g, "").slice(0, MAX_DIGITS)
          onChange(digits ? Number(digits) : null)
        }}
        className="h-11 ps-8 text-base tabular-nums"
      />
    </span>
  )
}
