import {
  RiArrowDownLine,
  RiArrowGoBackLine,
  RiEmotionUnhappyLine,
  RiHandCoinLine,
  RiMicLine,
  RiQuestionLine,
  RiRepeatLine,
  RiSpeakLine,
  type RemixiconComponentType,
} from "@remixicon/react"

import { useLanguage, type TextKey } from "@/hooks/use-language"
import { cn } from "@/lib/utils"

type Tone = "good" | "bad" | "neutral"

const branches: { icon: RemixiconComponentType; when: TextKey; then: TextKey; tone: Tone }[] = [
  { icon: RiHandCoinLine, when: "ruleGood", then: "ruleGoodThen", tone: "good" },
  { icon: RiRepeatLine, when: "ruleRepeat", then: "ruleRepeatThen", tone: "bad" },
  { icon: RiEmotionUnhappyLine, when: "ruleRude", then: "ruleRudeThen", tone: "bad" },
  { icon: RiQuestionLine, when: "ruleUnclear", then: "ruleUnclearThen", tone: "neutral" },
]

const endings: { when: TextKey; then: TextKey; tone: Tone }[] = [
  { when: "ruleAgree", then: "ruleAgreeThen", tone: "good" },
  { when: "ruleTurns", then: "ruleTurnsThen", tone: "neutral" },
  { when: "ruleZero", then: "ruleZeroThen", tone: "bad" },
]

const tones: Record<Tone, string> = {
  good: "border-gain/40 bg-[#effaf3] text-gain",
  bad: "border-destructive/30 bg-[#fff2f1] text-destructive",
  neutral: "border-[#8f9dff]/50 bg-accent text-[#3d489c]",
}

function Arrow({ className }: { className?: string }) {
  return (
    <RiArrowDownLine className={cn("mx-auto size-6 text-saffron", className)} aria-hidden="true" />
  )
}

/** A flow chart of what one turn can do to the call, and the ways a call ends. */
export function RuleFlow() {
  const { t } = useLanguage()
  return (
    <div className="flex flex-col gap-3">
      <p className="reveal mx-auto flex items-center gap-2.5 rounded-xl bg-primary px-6 py-4 text-lg font-medium text-primary-foreground">
        <RiMicLine className="size-6" /> {t("flow1")}
      </p>
      <Arrow />
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {branches.map(({ icon: Icon, when, then, tone }) => (
          <li key={when} className="reveal flex flex-col rounded-xl border bg-card p-4">
            <span className="flex items-center gap-2.5 font-medium">
              <Icon className="size-5 shrink-0" /> {t(when)}
            </span>
            <Arrow className="my-2 size-5" />
            <span
              className={cn(
                "mt-auto rounded-lg border px-3 py-2 text-center leading-snug font-semibold",
                tones[tone]
              )}
            >
              {t(then)}
            </span>
          </li>
        ))}
      </ul>
      <Arrow />
      <p className="reveal mx-auto flex items-center gap-2.5 rounded-xl border bg-card px-6 py-4 text-center font-medium">
        <RiSpeakLine className="size-5 shrink-0 text-saffron" /> {t("ruleLoop")}
        <RiArrowGoBackLine className="size-5 shrink-0 text-saffron" />
      </p>
      <Arrow />
      <ul className="grid gap-3 sm:grid-cols-3">
        {endings.map(({ when, then, tone }) => (
          <li key={when} className={cn("reveal rounded-xl border p-4 text-center", tones[tone])}>
            <span className="block text-sm text-foreground">{t(when)}</span>
            <span className="mt-1 block text-lg leading-snug font-semibold">{t(then)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
