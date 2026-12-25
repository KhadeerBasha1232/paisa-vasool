import {
  RiArrowRightSLine,
  RiChat1Line,
  RiMicLine,
  RiTranslate2,
  type RemixiconComponentType,
} from "@remixicon/react"

import { useLanguage, type TextKey } from "@/hooks/use-language"

const steps: { icon: RemixiconComponentType; text: TextKey }[] = [
  { icon: RiMicLine, text: "stepSpeak" },
  { icon: RiChat1Line, text: "stepMessage" },
  { icon: RiTranslate2, text: "stepTranslate" },
]

/** Shows what will happen before anything has been said. */
export function MessageSteps() {
  const { t } = useLanguage()
  return (
    <ol className="flex w-full items-start rounded-lg border border-dashed border-primary/20 px-2 py-5">
      {steps.map(({ icon: Icon, text }, index) => (
        <li key={text} className="relative flex min-w-0 flex-1 flex-col items-center gap-2 px-1.5">
          {index > 0 && (
            <RiArrowRightSLine className="absolute -start-2.5 top-3 size-5 text-saffron" />
          )}
          <span className="grid size-11 place-items-center rounded-full bg-secondary">
            <Icon className="size-5.5" />
          </span>
          <span className="max-w-full text-center text-sm leading-snug font-medium break-words">
            {t(text)}
          </span>
        </li>
      ))}
    </ol>
  )
}
