import { months } from "@/lib/story-rules"
import { cn } from "@/lib/utils"

export interface YearLineProps {
  /** How many months are behind the player */
  done: number
  label: string
}

/** The year as twelve dots. */
export function YearLine({ done, label }: YearLineProps) {
  return (
    <div role="img" aria-label={label} className="flex items-center gap-1">
      {months.map((_, index) => (
        <span
          key={index}
          className={cn(
            "h-2 flex-1 rounded-full transition-colors duration-500",
            index < done ? "bg-saffron" : index === done ? "bg-primary" : "bg-primary/15"
          )}
        />
      ))}
    </div>
  )
}
