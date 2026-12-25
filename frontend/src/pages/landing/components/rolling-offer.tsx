import { useCountUp } from "@/hooks/use-count-up"
import { formatRupees } from "@/lib/format-rupees"

export interface RollingOfferProps {
  from: number
  to: number
}

/** The offer rolls to its new value. Give it a new key to start again. */
export function RollingOffer({ from, to }: RollingOfferProps) {
  const shown = useCountUp(to, from)
  return (
    <p className="heading text-3xl whitespace-nowrap tabular-nums sm:text-[2.6rem] short:text-4xl">
      {formatRupees(shown)}
    </p>
  )
}
