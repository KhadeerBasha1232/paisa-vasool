import { useEffect, useState } from "react"

import { CharacterAvatar } from "@/components/characters/character-avatar"
import { useCountUp } from "@/hooks/use-count-up"
import { useLanguage } from "@/hooks/use-language"
import { formatRupees } from "@/lib/format-rupees"
import { cn } from "@/lib/utils"

/** How long each step stays up: ringing, you speak, he gives in. */
const STEP_MS = [1400, 2400, 4600]

/** A short call that plays over and over, to show what the game is at a glance. */
export function CallPreview() {
  const { t } = useLanguage()
  const [step, setStep] = useState(0)
  const offer = useCountUp(step === 2 ? 26000 : 20000)

  useEffect(() => {
    const timer = setTimeout(() => setStep((step + 1) % STEP_MS.length), STEP_MS[step])
    return () => clearTimeout(timer)
  }, [step])

  const bubble = "max-w-[88%] rounded-xl px-4 py-2.5 transition duration-500"
  const hidden = "translate-y-3 opacity-0"
  return (
    <figure className="mx-auto w-full max-w-md rounded-xl border bg-card p-6 shadow-sm">
      <div className="flex items-center gap-4">
        <CharacterAvatar
          character="landlord"
          mood={step === 2 ? "hurt" : "annoyed"}
          className="size-24"
        />
        <div className="min-w-0 flex-1">
          <p className="text-sm text-muted-foreground">{t("offer")}</p>
          <p className="heading text-4xl tabular-nums">{formatRupees(offer)}</p>
          <p
            className={cn(
              "mt-1 w-fit rounded-sm bg-gain px-3 py-0.5 text-xs font-semibold whitespace-nowrap text-white transition duration-500",
              step < 2 && "scale-75 opacity-0"
            )}
          >
            {t("goodMove")} +{formatRupees(6000)}
          </p>
        </div>
      </div>
      <div className="mt-5 flex flex-col gap-3 text-start leading-relaxed">
        <p
          className={cn(
            bubble,
            "ms-auto rounded-ee-sm bg-primary text-primary-foreground",
            step < 1 && hidden
          )}
        >
          {t("demoYou")}
        </p>
        <p className={cn(bubble, "me-auto rounded-es-sm border bg-card", step < 2 && hidden)}>
          {t("demoHim")}
        </p>
      </div>
    </figure>
  )
}
