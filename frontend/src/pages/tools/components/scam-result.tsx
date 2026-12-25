import { RiAlertLine, RiQuestionLine, RiSpamLine } from "@remixicon/react"

import { useLanguage, type TextKey } from "@/hooks/use-language"
import { cn } from "@/lib/utils"
import type { Danger, ScamCheck, ScamSign } from "@/types/tools"

export interface ScamResultProps {
  check: ScamCheck
}

const signTexts: Record<ScamSign, TextKey> = {
  urgency: "signUrgency",
  money: "signMoney",
  secret: "signSecret",
  link: "signLink",
  threat: "signThreat",
  pretend: "signPretend",
  prize: "signPrize",
  secrecy: "signSecrecy",
}

const looks: Record<
  Danger,
  { title: TextKey; text: TextKey; icon: typeof RiAlertLine; color: string }
> = {
  high: {
    title: "dangerHigh",
    text: "dangerText",
    icon: RiSpamLine,
    color: "border-[#f3b9a6] bg-[#ffe3da] text-[#8f2508]",
  },
  some: {
    title: "dangerSome",
    text: "dangerText",
    icon: RiAlertLine,
    color: "border-saffron/40 bg-[#fff3e0] text-[#7a4300]",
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
    <div role="status" className="flex w-full animate-rise-in flex-col gap-4">
      <div className={cn("rounded-lg border p-4", color)}>
        <h3 className="flex items-center gap-2 text-lg font-semibold">
          <Icon className="size-6 shrink-0" /> {t(title)}
        </h3>
        <p className="mt-1.5 leading-relaxed">{t(text)}</p>
      </div>
      {check.signs.length > 0 && (
        <div>
          <h3 className="font-semibold">{t("signsFound")}</h3>
          <ul className="mt-2 flex flex-col gap-2">
            {check.signs.map((sign) => (
              <li key={sign} className="flex items-center gap-3 rounded-lg border px-3 py-2.5">
                <RiAlertLine className="size-5 shrink-0 text-saffron" /> {t(signTexts[sign])}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
