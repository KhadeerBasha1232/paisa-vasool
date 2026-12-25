/** Shows that the character is thinking. */
export function TypingDots() {
  return (
    <span
      className="absolute start-0 top-0 flex gap-1.5 rounded-xl rounded-es-sm bg-secondary px-4 py-4"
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
