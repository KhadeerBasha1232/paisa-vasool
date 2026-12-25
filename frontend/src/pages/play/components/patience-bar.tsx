import { cn } from "@/lib/utils"

export interface PatienceBarProps {
  label: string
  value: number
  max: number
  /** Shown under the bar, such as the turns left */
  note?: string
}

export function PatienceBar({ label, value, max, note }: PatienceBarProps) {
  const color = value <= 1 ? "bg-destructive" : value <= 3 ? "bg-saffron" : "bg-primary"
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <span className="text-sm leading-tight text-muted-foreground">{label}</span>
      <span className="flex gap-1" role="img" aria-label={`${label}: ${value} / ${max}`}>
        {Array.from({ length: max }, (_, index) => (
          <span
            key={index}
            className={cn(
              "h-2 w-5 rounded-full transition-colors duration-500",
              index < value ? color : "bg-border"
            )}
          />
        ))}
      </span>
      {note && <span className="text-sm leading-tight font-medium tabular-nums">{note}</span>}
    </div>
  )
}
