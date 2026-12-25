import { cn } from "@/lib/utils"

export interface PatienceBarProps {
  label: string
  value: number
  max: number
}

export function PatienceBar({ label, value, max }: PatienceBarProps) {
  const color = value <= 1 ? "bg-destructive" : value <= 3 ? "bg-saffron" : "bg-primary"
  return (
    <div
      className="flex min-w-0 flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-2"
      role="img"
      aria-label={`${label}: ${value} / ${max}`}
    >
      <span className="text-sm leading-tight text-muted-foreground">{label}</span>
      <span className="flex gap-1">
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
    </div>
  )
}
