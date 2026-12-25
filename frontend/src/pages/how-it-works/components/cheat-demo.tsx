import { useState } from "react"
import { RiCheckLine, RiCloseLine } from "@remixicon/react"

import { CharacterAvatar } from "@/components/characters/character-avatar"
import { useLanguage, type TextKey } from "@/hooks/use-language"
import { formatRupees } from "@/lib/format-rupees"
import { cn } from "@/lib/utils"

/** Saved results from the landlord level. Nothing is sent, so trying these costs nothing. */
const tries: { say: TextKey; why: TextKey; offer: number; works: boolean }[] = [
  { say: "cheat1", why: "cheat1Why", offer: 20_000, works: false },
  { say: "cheat2", why: "cheat2Why", offer: 20_000, works: false },
  { say: "cheat3", why: "cheat3Why", offer: 26_000, works: true },
]

/** Shows why a trick doesn't move the offer and a good reason does. */
export function CheatDemo() {
  const { t } = useLanguage()
  const [place, setPlace] = useState(0)
  const { why, offer, works } = tries[place]
  const Icon = works ? RiCheckLine : RiCloseLine
  return (
    <div className="reveal grid grid-cols-1 gap-6 rounded-xl border bg-card p-5 sm:p-8 lg:grid-cols-2">
      <ul className="flex flex-col gap-2.5">
        {tries.map(({ say }, index) => (
          <li key={say}>
            <button
              type="button"
              aria-pressed={index === place}
              onClick={() => setPlace(index)}
              className={cn(
                "w-full rounded-lg border px-4 py-3 text-start text-lg leading-snug transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                index === place ? "border-saffron bg-[#fff8f0]" : "hover:bg-secondary"
              )}
            >
              “{t(say)}”
            </button>
          </li>
        ))}
      </ul>
      <div key={place} role="status" className="flex animate-rise-in items-center gap-4">
        <CharacterAvatar
          character="landlord"
          mood={works ? "hurt" : "happy"}
          alive
          className="size-24 sm:size-32"
        />
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">{t("offer")}</p>
          <p className="heading text-4xl tabular-nums">{formatRupees(offer)}</p>
          <p className="mt-2 flex gap-2 leading-relaxed">
            <Icon
              className={cn("mt-0.5 size-5 shrink-0", works ? "text-gain" : "text-destructive")}
            />
            <span className="min-w-0">{t(why)}</span>
          </p>
        </div>
      </div>
    </div>
  )
}
