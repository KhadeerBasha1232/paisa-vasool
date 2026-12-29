import { RiChatQuoteLine, RiFileCopyLine } from "@remixicon/react"
import { toast } from "sonner"

import { OwnVoice } from "@/components/own-voice"
import { PillButton } from "@/components/pill-button"
import { useLanguage } from "@/hooks/use-language"
import type { GameResult } from "@/types/game"

export interface RealLifeCardProps {
  level: string
  result: GameResult
}

const MAX_LINES = 3

/** The strongest lines from this call, ready for the real conversation. */
export function RealLifeCard({ level, result }: RealLifeCardProps) {
  const { t } = useLanguage()
  const moves = [...result.used, ...result.missed]
    .sort((a, b) => Math.abs(b.effect) - Math.abs(a.effect))
    .slice(0, MAX_LINES)
  const lines = moves.map((move) => move.better)
  if (!lines.length) return null

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(lines.map((line) => `• ${line}`).join("\n"))
      toast.success(t("copied"))
    } catch {
      toast.error(t("loadFailed"))
    }
  }

  return (
    <section className="flex animate-rise-in flex-col items-start gap-3 rounded-xl border border-saffron/30 bg-[#fff8f0] p-5">
      <header>
        <h2 className="heading text-2xl">{t("realTitle")}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{t("realText")}</p>
      </header>
      <ul className="flex flex-col gap-2.5">
        {lines.map((line) => (
          <li key={line} className="flex gap-2.5 leading-relaxed">
            <RiChatQuoteLine className="mt-1 size-4.5 shrink-0 text-saffron" />
            <span className="min-w-0">{line}</span>
          </li>
        ))}
      </ul>
      <PillButton tone="light" className="min-h-10 text-sm" onClick={() => void copy()}>
        <RiFileCopyLine /> {t("copyLines")}
      </PillButton>
      {/* Only our own written lines may be spoken in a cloned voice */}
      <OwnVoice level={level} move={moves[0].id.startsWith("fact_") ? "show_proof" : moves[0].id} />
    </section>
  )
}
