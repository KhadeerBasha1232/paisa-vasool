import { useCountUp } from "@/hooks/use-count-up"
import { formatRupees } from "@/lib/format-rupees"
import { cn } from "@/lib/utils"
import type { GoodMove } from "@/types/game"

export interface OfferDisplayProps {
  label: string
  offer: number
  goodMoves: GoodMove[]
  goodMoveLabel: string
  /** Where the call began */
  opening: number
  openingLabel: string
}

/** The current offer, which rolls up while the good move floats above it. */
export function OfferDisplay({
  label,
  offer,
  goodMoves,
  goodMoveLabel,
  opening,
  openingLabel,
}: OfferDisplayProps) {
  const shown = useCountUp(offer)
  const total = goodMoves.reduce((sum, move) => sum + move.effect, 0)

  return (
    <div className="relative text-center">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p
        className={cn(
          "heading text-5xl tabular-nums transition-colors duration-300 sm:text-6xl",
          shown !== offer && "text-gain"
        )}
        aria-live="polite"
        aria-label={formatRupees(offer)}
      >
        {formatRupees(shown)}
      </p>
      <p
        className={cn(
          "mt-0.5 text-sm text-muted-foreground tabular-nums transition-opacity duration-500",
          offer === opening && "opacity-0"
        )}
      >
        {openingLabel}
      </p>
      {total !== 0 && (
        <p
          key={goodMoves.map((move) => move.id).join()}
          className="absolute inset-x-0 -top-7 mx-auto w-fit animate-rise rounded-sm bg-gain px-4 py-1 text-sm font-semibold whitespace-nowrap text-white"
          role="status"
        >
          {goodMoveLabel} {total > 0 ? "+" : "−"}
          {formatRupees(Math.abs(total))}
        </p>
      )}
    </div>
  )
}
