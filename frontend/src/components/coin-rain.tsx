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
          className="absolute top-0 grid animate-fall place-items-center rounded-full border-2 border-[#c98a12] bg-linear-to-br from-[#ffe08a] to-[#f0a81c] font-bold text-[#8a5a06]"
          style={{ ...style, left: `${left}%`, width: size, height: size, fontSize: size * 0.55 }}
        >
          ₹
        </span>
      ))}
    </div>
  )
}
