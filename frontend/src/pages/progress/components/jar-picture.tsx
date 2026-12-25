import { useId } from "react"

export interface JarPictureProps {
  /** From 0 to 1 */
  fill: number
  className?: string
}

const ROWS = 9
const PER_ROW = 6
const FLOOR = 262
const ROW_HEIGHT = 21

/** Coins from the floor up, each row shifted a little so the pile looks poured in. */
const COINS = Array.from({ length: ROWS * PER_ROW }, (_, index) => {
  const row = Math.floor(index / PER_ROW)
  const place = index % PER_ROW
  return {
    x: 48 + place * 29 + ((row * 13) % 17) - 6,
    y: FLOOR - row * ROW_HEIGHT - ((index * 7) % 5),
    tilt: ((index * 37) % 50) - 25,
    silver: index % 4 === 1,
  }
})

/** A glass jar that fills up with rupee coins. */
export function JarPicture({ fill, className }: JarPictureProps) {
  const id = useId()
  const count = Math.round(Math.min(1, Math.max(0, fill)) * COINS.length)
  return (
    <svg viewBox="0 0 240 300" className={className} aria-hidden="true">
      <defs>
        <clipPath id={`${id}-glass`}>
          <path d="M62 62H178C178 78 212 84 212 112V258C212 276 200 286 184 286H56C40 286 28 276 28 258V112C28 84 62 78 62 62Z" />
        </clipPath>
        <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe9a8" />
          <stop offset="0.5" stopColor="#d9a336" />
          <stop offset="1" stopColor="#96661a" />
        </linearGradient>
        <linearGradient id={`${id}-steel`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.5" stopColor="#b9bfcc" />
          <stop offset="1" stopColor="#7a8092" />
        </linearGradient>
        <linearGradient id={`${id}-shine`} x1="0" x2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.7" />
          <stop offset="0.2" stopColor="#ffffff" stopOpacity="0.1" />
          <stop offset="0.85" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="1" stopColor="#8f9dff" stopOpacity="0.35" />
        </linearGradient>
      </defs>
      <ellipse cx="120" cy="288" rx="96" ry="8" fill="#1e2033" opacity="0.12" />
      <g clipPath={`url(#${id}-glass)`}>
        <rect width="240" height="300" fill="#eef1ff" opacity="0.75" />
        {COINS.slice(0, count).map(({ x, y, tilt, silver }, index) => (
          <g key={index} className="animate-rise-in" style={{ animationDelay: `${index * 25}ms` }}>
            <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
              <ellipse cy="4" rx="19" ry="13" fill={silver ? "#5f6577" : "#7a5212"} />
              <ellipse rx="19" ry="13" fill={`url(#${id}-gold)`} />
              <ellipse rx="13" ry="8.5" fill={`url(#${id}-${silver ? "steel" : "gold"})`} />
              <text
                y="4.5"
                textAnchor="middle"
                fontSize="13"
                fontWeight="700"
                fill={silver ? "#4a5063" : "#7a5212"}
              >
                ₹
              </text>
            </g>
          </g>
        ))}
        <rect width="240" height="300" fill={`url(#${id}-shine)`} />
      </g>
      <path
        d="M62 62H178C178 78 212 84 212 112V258C212 276 200 286 184 286H56C40 286 28 276 28 258V112C28 84 62 78 62 62Z"
        fill="none"
        stroke="#aab4dc"
        strokeWidth="3"
      />
      <path d="M44 118V240" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" opacity="0.8" />
      <rect x="54" y="34" width="132" height="30" rx="8" fill="#e8622a" />
      <rect x="54" y="34" width="132" height="10" rx="5" fill="#ff9a5c" />
      <rect x="98" y="38" width="44" height="6" rx="3" fill="#5e2410" />
    </svg>
  )
}
