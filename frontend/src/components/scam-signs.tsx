import type { CSSProperties } from "react"
import {
  RiAlarmWarningLine,
  RiErrorWarningLine,
  RiEyeOffLine,
  RiGiftLine,
  RiKey2Line,
  RiLinksLine,
  RiMoneyRupeeCircleLine,
  RiSpyLine,
  type RemixiconComponentType,
} from "@remixicon/react"

import { useLanguage, type TextKey } from "@/hooks/use-language"
import type { ScamSign } from "@/types/tools"

export interface ScamSignsProps {
  title: string
  found: ScamSign[]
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

/** The warning signs in a message or a call, one per line. */
export function ScamSigns({ title, found }: ScamSignsProps) {
  const { t } = useLanguage()
  if (found.length === 0) return null
  return (
    <div className="w-full">
      <h3 className="font-semibold">{title}</h3>
      <ul className="mt-3 grid grid-cols-1 gap-2.5">
        {found.map((sign, index) => {
          const { text, icon: Icon } = signs[sign]
          return (
            <li
              key={sign}
              style={{ "--delay": `${150 + index * 90}ms` } as CSSProperties}
              className="flex animate-rise-in items-center gap-3 rounded-lg border p-3"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-saffron/10 text-[#b84a00]">
                <Icon className="size-5" />
              </span>
              <span className="min-w-0 leading-snug font-medium">{t(text)}</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
