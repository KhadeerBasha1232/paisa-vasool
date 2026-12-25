import type { CSSProperties } from "react"
import {
  RiAlarmWarningLine,
  RiAlertLine,
  RiErrorWarningLine,
  RiEyeOffLine,
  RiGiftLine,
  RiKey2Line,
  RiLinksLine,
  RiMoneyRupeeCircleLine,
  RiQuestionLine,
  RiSpamLine,
  RiSpyLine,
  type RemixiconComponentType,
} from "@remixicon/react"

import { useLanguage, type TextKey } from "@/hooks/use-language"
import { cn } from "@/lib/utils"
import type { Danger, ScamCheck, ScamSign } from "@/types/tools"

export interface ScamResultProps {
  check: ScamCheck
}

const signs: Record<ScamSign, { text: TextKey; icon: RemixiconComponentType }> = {
  urgency: { text: "signUrgency", icon: RiAlarmWarningLine },
  money: { text: "signMoney", icon: RiMoneyRupeeCircleLine },
  secret: { text: "signSecret", icon: RiKey2Line },
  link: { text: "signLink", icon: RiLinksLine },
  threat: { text: "signThreat", icon: RiErrorWarningLine },
  pretend: { text: "signPretend", icon: RiSpyLine },
  prize: { text: "signPrize", icon: RiGiftLine },
  secrecy: { text: "signSecrecy", icon: RiEyeOffLine },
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
      {check.signs.length > 0 && (
        <div>
          <h3 className="font-semibold">{t("signsFound")}</h3>
          <ul className="mt-3 grid grid-cols-1 gap-2.5">
            {check.signs.map((sign, index) => {
              const { text: name, icon: SignIcon } = signs[sign]
              return (
                <li
                  key={sign}
                  style={{ "--delay": `${150 + index * 90}ms` } as CSSProperties}
                  className="flex animate-rise-in items-center gap-3 rounded-lg border p-3"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-saffron/10 text-[#b84a00]">
                    <SignIcon className="size-5" />
                  </span>
                  <span className="min-w-0 leading-snug font-medium">{t(name)}</span>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}
