import type { CSSProperties } from "react"

const COINS = Array.from({ length: 26 }, (_, index) => ({
  // Spread evenly but not in an obvious pattern
  left: (index * 37 + 11) % 100,
  size: 18 + ((index * 7) % 5) * 5,
  style: {
    "--delay": `${(index * 97) % 1400}ms`,
    "--drift": `${((index * 53) % 120) - 60}px`,
    "--spin": `${720 + ((index * 5) % 4) * 180}deg`,
  } as CSSProperties,
}))

/** A steel centre in a brass ring, like the ₹10 coin */
const METALS =
  "radial-gradient(circle at 46% 44%, #ffffff 0, #d3d8e2 24%, #979eae 40%, #6b4a12 42%, #e9bd5c 45%, #c08c2c 60%, #8a6119 72%)"

/** Rupee coins that fall once across the screen to celebrate a good result. */
export function CoinRain() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden motion-reduce:hidden"
      aria-hidden="true"
    >
      {COINS.map(({ left, size, style }) => (
        <span
          key={left}
          className="absolute top-0 grid animate-fall place-items-center rounded-full border border-[#7d5716] font-bold text-[#4a5063] inset-shadow-2xs inset-shadow-white/80"
          style={{
            ...style,
            left: `${left}%`,
            width: size,
            height: size,
            fontSize: size * 0.42,
            background: METALS,
          }}
        >
          ₹
        </span>
      ))}
    </div>
  )
}
