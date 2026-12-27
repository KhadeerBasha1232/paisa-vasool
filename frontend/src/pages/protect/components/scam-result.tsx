import {
  RiAlertLine,
  RiQuestionLine,
  RiSpamLine,
  type RemixiconComponentType,
} from "@remixicon/react"

import { ScamSigns } from "@/components/scam-signs"
import { useLanguage, type TextKey } from "@/hooks/use-language"
import { cn } from "@/lib/utils"
import { ScamPractice } from "@/pages/protect/components/scam-practice"
import type { Danger, ScamCheck } from "@/types/tools"

export interface ScamResultProps {
  check: ScamCheck
}

const looks: Record<
  Danger,
  { title: TextKey; text: TextKey; icon: RemixiconComponentType; color: string }
> = {
  high: {
    title: "dangerHigh",
    text: "dangerText",
    icon: RiSpamLine,
    color: "bg-[#a52d0b] text-white",
  },
  some: {
    title: "dangerSome",
    text: "dangerText",
    icon: RiAlertLine,
    color: "border border-saffron/40 bg-[#fff3e0] text-[#7a4300]",
  },
  // Grey rather than green, because nothing here can promise that a message is safe
  none: {
    title: "dangerNone",
    text: "dangerNoneText",
    icon: RiQuestionLine,
    color: "bg-secondary",
  },
}

/** What the warning signs add up to, and what to do next. */
export function ScamResult({ check }: ScamResultProps) {
  const { t } = useLanguage()
  const { title, text, icon: Icon, color } = looks[check.danger]
  return (
    <div role="status" className="flex w-full flex-col gap-5">
      <div className={cn("flex animate-pop gap-3.5 rounded-lg p-4 sm:p-5", color)}>
        <Icon className="size-8 shrink-0" />
        <div className="min-w-0">
          <h3 className="heading text-2xl leading-tight">{t(title)}</h3>
          <p className="mt-1.5 leading-relaxed">{t(text)}</p>
        </div>
      </div>
      <ScamSigns title={t("signsFound")} found={check.signs} />
      <ScamPractice signs={check.signs} />
    </div>
  )
}
