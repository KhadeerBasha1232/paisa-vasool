import { cn } from "@/lib/utils"

export interface ChoiceRowProps<T extends string> {
  /** Said by screen readers, and shown unless `hideLabel` is set */
  label: string
  hideLabel?: boolean
  options: { value: T; text: string }[]
  value: T | null
  onChange: (value: T) => void
}

/** Two to four short answers, of which one can be chosen. */
export function ChoiceRow<T extends string>({
  label,
  hideLabel,
  options,
  value,
  onChange,
}: ChoiceRowProps<T>) {
  return (
    <fieldset className="w-full min-w-0">
      <legend className={hideLabel ? "sr-only" : "mb-2 leading-relaxed font-medium"}>{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={value === option.value}
            onClick={() => onChange(option.value)}
            className={cn(
              "min-h-10 rounded-full border px-4 py-1.5 text-start text-sm leading-tight font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              value === option.value
                ? "border-primary bg-primary text-primary-foreground"
                : "bg-card hover:bg-secondary"
            )}
          >
            {option.text}
          </button>
        ))}
      </div>
    </fieldset>
  )
}
