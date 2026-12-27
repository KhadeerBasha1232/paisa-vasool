import {
  RiArrowDownSLine,
  RiCalculatorLine,
  RiChatQuoteLine,
  RiErrorWarningLine,
  RiFileSearchLine,
  RiHeadphoneLine,
  RiImageLine,
  RiMicLine,
  RiSearchEyeLine,
  RiShieldCheckLine,
  RiTranslate2,
  RiVolumeUpLine,
  type RemixiconComponentType,
} from "@remixicon/react"

import { useLanguage, type TextKey } from "@/hooks/use-language"
import { cn } from "@/lib/utils"
import type { StepService, WorkStep } from "@/types/steps"

interface About {
  icon: RemixiconComponentType
  name: string
  text: TextKey
  mode: TextKey
}

const OWN = "Paisa Vasool"
const about: Record<StepService, About> = {
  saaras: { icon: RiHeadphoneLine, name: "Saaras v4", text: "hoodSaaras", mode: "hoodLive" },
  prism: { icon: RiShieldCheckLine, name: "Sarvam Prism", text: "hoodPrism", mode: "hoodLive" },
  clef: { icon: RiImageLine, name: "Clef", text: "modelClef", mode: "hoodLive" },
  "105b": { icon: RiChatQuoteLine, name: "Sarvam 105B", text: "hoodChat", mode: "hoodLive" },
  bulbul_pro: { icon: RiVolumeUpLine, name: "Bulbul v4 Pro", text: "hoodVoice", mode: "hoodLive" },
  bulbul_flash: {
    icon: RiVolumeUpLine,
    name: "Bulbul v4 Flash",
    text: "hoodVoice",
    mode: "hoodLive",
  },
  dictate: { icon: RiMicLine, name: "Dictate", text: "modelDictate", mode: "hoodLive" },
  translate: {
    icon: RiTranslate2,
    name: "Sarvam Translate",
    text: "modelTranslate",
    mode: "hoodLive",
  },
  document: { icon: RiFileSearchLine, name: "Document AI", text: "hoodDocument", mode: "hoodLive" },
  gemma: { icon: RiSearchEyeLine, name: "EmbeddingGemma 2", text: "modelEmbed", mode: "hoodLive" },
  rules: { icon: RiCalculatorLine, name: OWN, text: "hoodRules", mode: "hoodLive" },
  written: { icon: RiChatQuoteLine, name: OWN, text: "hoodWritten", mode: "hoodReady" },
  prepared: { icon: RiVolumeUpLine, name: "Bulbul", text: "hoodRecorded", mode: "hoodReady" },
  sample: { icon: RiFileSearchLine, name: OWN, text: "hoodSample", mode: "hoodReady" },
  scripted: { icon: RiChatQuoteLine, name: OWN, text: "proofScript", mode: "hoodReady" },
}

export interface UnderTheHoodProps {
  steps: WorkStep[]
  className?: string
}

/** What did the work behind an answer. Closed until someone wants to know. */
export function UnderTheHood({ steps, className }: UnderTheHoodProps) {
  const { t } = useLanguage()
  if (!steps.length) return null
  return (
    <details className={cn("group/hood w-full rounded-xl border bg-card text-start", className)}>
      <summary className="flex cursor-pointer list-none items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
        <RiCalculatorLine className="size-4 text-saffron" />
        <span className="flex-1">{t("hoodTitle")}</span>
        <RiArrowDownSLine className="size-5 transition-transform group-open/hood:rotate-180" />
      </summary>
      <ul className="max-h-60 divide-y overflow-y-auto border-t px-4">
        {steps.map(({ service, ms, ok }, index) => {
          const { icon: Icon, name, text, mode } = about[service]
          return (
            <li key={index} className="flex gap-3 py-3 text-sm">
              {ok ? (
                <Icon className="mt-0.5 size-4.5 shrink-0 text-saffron" />
              ) : (
                <RiErrorWarningLine className="mt-0.5 size-4.5 shrink-0 text-destructive" />
              )}
              <span className="min-w-0 flex-1">
                <span className="font-semibold">{name}</span>
                <span className="block leading-relaxed text-muted-foreground">
                  {t(ok ? text : "hoodFailed")}
                </span>
              </span>
              <span className="shrink-0 text-end">
                {ok && t(mode)}
                {ms !== null && (
                  <span className="block text-muted-foreground tabular-nums">{ms} ms</span>
                )}
              </span>
            </li>
          )
        })}
      </ul>
      {steps.some(({ ms }) => ms !== null) && (
        <p className="border-t px-4 py-2.5 text-xs leading-relaxed text-muted-foreground">
          {t("hoodNote")}
        </p>
      )}
    </details>
  )
}
