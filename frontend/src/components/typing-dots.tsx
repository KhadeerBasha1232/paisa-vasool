import { cn } from "@/lib/utils"

export interface TypingDotsProps {
  className?: string
}

/** Shows that the character is thinking. */
export function TypingDots({ className }: TypingDotsProps) {
  return (
    <span
      className={cn("flex w-fit gap-1.5 rounded-xl rounded-es-sm px-4 py-4", className)}
      aria-hidden="true"
    >
      {[0, 150, 300].map((delay) => (
        <span
          key={delay}
          className="size-2 animate-bounce rounded-full bg-muted-foreground/60"
          style={{ animationDelay: `${delay}ms` }}
        />
      ))}
    </span>
  )
}
