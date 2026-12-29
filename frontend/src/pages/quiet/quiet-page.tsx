import { RiArrowRightLine, RiMicOffLine, RiPlayFill, RiRestartLine } from "@remixicon/react"

import { CharacterAvatar } from "@/components/characters/character-avatar"
import { Ornament } from "@/components/ornament"
import { PillButton } from "@/components/pill-button"
import { PillLink } from "@/components/pill-link"
import { RollingOffer } from "@/components/rolling-offer"
import { TimeRing } from "@/components/time-ring"
import { useLanguage } from "@/hooks/use-language"
import { useVoiceLevel } from "@/hooks/use-voice-level"
import { formatRupees } from "@/lib/format-rupees"
import { prices, useSilence } from "@/pages/quiet/hooks/use-silence"
import { paths } from "@/routes/paths"

const target = prices[prices.length - 1]

/** Name your price, then say nothing. The shopkeeper can't stand it. */
export default function QuietPage() {
  const { t } = useLanguage()
  const { ready, phase, step, left, hasMic, line, start, goQuiet, speakUp } = useSilence()
  const face = useVoiceLevel<HTMLDivElement>()
  const price = prices[step]
  const over = phase === "won" || phase === "spoke"
  const playing = phase !== "ready" && phase !== "starting"
  const saved = prices[0] - price

  return (
    <main className="mx-auto flex w-full max-w-xl flex-col items-center gap-6 px-5 pt-4 pb-16 text-center lg:pt-10">
      <header className="flex flex-col items-center gap-3">
        <Ornament className="text-white" />
        <h1 className="heading text-4xl sm:text-5xl">{t("quietTitle")}</h1>
        {!playing && <p className="text-lg leading-relaxed text-balance">{t("quietText")}</p>}
      </header>

      <div ref={face}>
        <TimeRing
          left={phase === "silence" ? left : 1}
          label={t(phase === "silence" ? "quietNow" : "quietTitle")}
        >
          <CharacterAvatar
            character="broker"
            mood={
              phase === "won"
                ? "hurt"
                : phase === "spoke"
                  ? "happy"
                  : step >= 2
                    ? "annoyed"
                    : "warm"
            }
            alive
            className="size-full"
          />
        </TimeRing>
      </div>

      {playing && (
        <>
          <RollingOffer key={step} from={prices[step - 1] ?? price} to={price} />
          <p className="heading text-2xl leading-snug" role="status">
            “{line}”
          </p>
        </>
      )}

      {!playing && (
        <>
          <PillButton
            className="min-h-14 px-8 text-lg"
            disabled={!ready || phase === "starting"}
            onClick={start}
          >
            <RiPlayFill /> {t("quietStart")}
          </PillButton>
          <p className="text-sm leading-relaxed text-muted-foreground">{t("quietPrivacy")}</p>
        </>
      )}
      {phase === "name_price" && (
        <>
          <p className="text-lg leading-relaxed">
            {t("quietSay", { amount: formatRupees(target) })}
          </p>
          <PillButton className="min-h-14 px-8 text-lg" autoFocus onClick={goQuiet}>
            {t("quietSaid")} <RiArrowRightLine />
          </PillButton>
        </>
      )}
      {phase === "silence" && (
        <>
          <p className="flex items-center gap-2 text-xl font-semibold text-[#b84a00]">
            <RiMicOffLine className="size-6" /> {t("quietNow")}
          </p>
          <PillButton tone="light" onClick={speakUp}>
            {t("quietGiveUp")}
          </PillButton>
          {!hasMic && <p className="text-sm text-muted-foreground">{t("quietNoMic")}</p>}
        </>
      )}

      {over && (
        <section className="flex w-full animate-rise-in flex-col items-center gap-4 rounded-xl border bg-card p-5 sm:p-6">
          <h2 className="heading text-3xl">
            {phase === "won"
              ? t("quietWon", { amount: formatRupees(saved) })
              : t("quietSpoke", { amount: formatRupees(price) })}
          </h2>
          <p className="text-lg leading-relaxed">{t("quietLesson")}</p>
          <PillButton onClick={start}>
            <RiRestartLine /> {t("playAgain")}
          </PillButton>
          <PillLink to={paths.briefing("repair")} tone="light" className="h-auto min-h-12 py-2">
            {t("quietNext")} <RiArrowRightLine />
          </PillLink>
        </section>
      )}
    </main>
  )
}
