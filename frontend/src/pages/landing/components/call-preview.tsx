import { useEffect, useState, type CSSProperties } from "react"
import { RiMicFill, RiVolumeUpFill } from "@remixicon/react"

import { CharacterAvatar } from "@/components/characters/character-avatar"
import { backgrounds } from "@/components/characters/looks"
import { useLanguage, type TextKey } from "@/hooks/use-language"
import { formatRupees } from "@/lib/format-rupees"
import { cn } from "@/lib/utils"
import { RollingOffer } from "@/components/rolling-offer"
import { SoundWave } from "@/components/sound-wave"
import { TypingDots } from "@/components/typing-dots"
import type { Mood } from "@/types/game"

interface Scene {
  character: string
  name: TextKey
  you: TextKey
  reply: TextKey
  from: number
  to: number
  mood: Mood
}

const scenes: Scene[] = [
  {
    character: "landlord",
    name: "demoLandlordName",
    you: "demoLandlordYou",
    reply: "demoLandlordReply",
    from: 20_000,
    to: 26_000,
    mood: "hurt",
  },
  {
    character: "auto",
    name: "demoAutoName",
    you: "demoAutoYou",
    reply: "demoAutoReply",
    from: 300,
    to: 250,
    mood: "hurt",
  },
  {
    character: "hr",
    name: "demoHrName",
    you: "demoHrYou",
    reply: "demoHrReply",
    from: 600_000,
    to: 650_000,
    mood: "happy",
  },
]

/** How long each step lasts: you speak, they think, they give in. */
const STEP_MS = [2400, 1100, 4300]
const SCENE_MS = STEP_MS.reduce((total, ms) => total + ms, 0)

const bubble = "w-fit max-w-[90%] rounded-xl px-4 py-2.5 transition duration-500"

/** Short calls that play one after another, to show what the game is at a glance. */
export function CallPreview() {
  const { t } = useLanguage()
  const [{ index, step }, setPlace] = useState({ index: 0, step: 0 })
  const scene = scenes[index]
  const improved = step === 2

  useEffect(() => {
    const timer = setTimeout(() => {
      setPlace(
        step < 2 ? { index, step: step + 1 } : { index: (index + 1) % scenes.length, step: 0 }
      )
    }, STEP_MS[step])
    return () => clearTimeout(timer)
  }, [index, step])

  return (
    <figure className="mx-auto w-full max-w-md overflow-hidden rounded-xl border bg-card text-start shadow-sm">
      <div
        className="relative flex h-48 items-end justify-between gap-2 overflow-hidden ps-5 sm:h-52 sm:ps-6 short:h-36"
        style={{ background: backgrounds[scene.character] }}
      >
        <div className="relative z-10 min-w-0 flex-1 self-center text-primary">
          <p className="font-semibold whitespace-nowrap">{t(scene.name)}</p>
          <p className="mt-2 text-sm opacity-75 short:mt-0">{t("offer")}</p>
          <RollingOffer key={index} from={scene.from} to={improved ? scene.to : scene.from} />
          <p
            className={cn(
              "mt-2 w-fit rounded-sm bg-gain px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-white transition duration-500 short:mt-1",
              !improved && "translate-y-2 scale-75 opacity-0"
            )}
          >
            {t("goodMove")} {scene.to > scene.from ? "+" : "−"}
            {formatRupees(Math.abs(scene.to - scene.from))}
          </p>
        </div>
        <div
          key={index}
          className={cn("-me-5 shrink-0 animate-rise-in sm:me-0", improved && "animate-talk")}
        >
          <CharacterAvatar
            character={scene.character}
            mood={improved ? scene.mood : "annoyed"}
            bare
            alive
            className="size-36 translate-y-2 max-[22rem]:size-26 sm:size-48 short:size-32"
          />
        </div>
      </div>

      <div className="grid gap-3 p-4 leading-relaxed sm:p-5 short:p-4 short:text-[0.95rem] short:leading-normal">
        {/* Every scene shares one cell, so the card keeps its height when the scene changes */}
        <div className="grid">
          {scenes.map((item, place) => {
            const current = place === index
            return (
              <div
                key={item.character}
                aria-hidden={!current}
                className={cn("flex flex-col gap-3 [grid-area:1/1]", !current && "invisible")}
              >
                <p
                  className={cn(
                    bubble,
                    "ms-auto rounded-ee-sm bg-primary text-primary-foreground",
                    !current && "translate-y-3 opacity-0"
                  )}
                >
                  {t(item.you)}
                </p>
                <div className="relative">
                  <p
                    className={cn(
                      bubble,
                      "rounded-es-sm bg-secondary",
                      !(current && improved) && "translate-y-3 opacity-0"
                    )}
                  >
                    {t(item.reply, { amount: formatRupees(item.to) })}
                  </p>
                  {current && step === 1 && (
                    <TypingDots className="absolute start-0 top-0 bg-secondary" />
                  )}
                </div>
              </div>
            )
          })}
        </div>

        <div className="flex items-center justify-between gap-3 border-t pt-4 short:pt-3">
          <div
            className={cn(
              "flex items-center gap-2.5 transition-colors duration-300",
              step === 0 ? "text-saffron" : improved ? "text-gain" : "text-muted-foreground"
            )}
          >
            {improved ? <RiVolumeUpFill className="size-5" /> : <RiMicFill className="size-5" />}
            <SoundWave active={step !== 1} />
          </div>
          <div className="flex gap-2">
            {scenes.map((item, place) => (
              <button
                key={item.character}
                type="button"
                aria-label={t(item.name)}
                aria-pressed={place === index}
                onClick={() => setPlace({ index: place, step: 0 })}
                className={cn(
                  "group flex flex-col items-center gap-1.5 rounded-sm transition duration-200 outline-none hover:opacity-100 focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-90",
                  place !== index && "opacity-50"
                )}
              >
                <CharacterAvatar character={item.character} mood="warm" className="size-10" />
                <span className="h-1 w-10 overflow-hidden rounded-full bg-border">
                  {place === index && (
                    <span
                      className="block h-full origin-left animate-fill rounded-full bg-saffron"
                      style={{ "--duration": `${SCENE_MS}ms` } as CSSProperties}
                    />
                  )}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </figure>
  )
}
