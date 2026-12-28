import { RiRefreshLine } from "@remixicon/react"

import { PillButton } from "@/components/pill-button"
import { SpeakOrType } from "@/components/speak-or-type"
import { useLanguage, type TextKey } from "@/hooks/use-language"
import type { LostAnswer } from "@/pages/protect/hooks/use-short-practice"

export interface PracticeAnswerProps<Move extends string> {
  turn: number
  busy: boolean
  lost: LostAnswer | null
  choices: { move: Move; text: TextKey }[]
  onSend: (words: string | Blob) => void
  onChoose: (move: Move, words: string) => void
}

const button = "h-auto min-h-11 py-2 text-sm"

/** Speak, type or tap an answer. An answer that got lost can be sent again. */
export function PracticeAnswer<Move extends string>({
  turn,
  busy,
  lost,
  choices,
  onSend,
  onChoose,
}: PracticeAnswerProps<Move>) {
  const { t } = useLanguage()
  return (
    <>
      {lost && (
        <div
          role="alert"
          className="flex w-full flex-col items-start gap-3 rounded-xl border border-saffron/40 bg-[#fff6ec] p-4"
        >
          <p>{lost.why}</p>
          <PillButton className={button} onClick={() => onSend(lost.words)}>
            <RiRefreshLine /> {t("tryAgain")}
          </PillButton>
        </div>
      )}
      <SpeakOrType
 handsFree
        key={turn}
        label={t("typeHere")}
        placeholder=""
        submitText={t("send")}
        busyText={busy ? t("thinking") : null}
        maxLength={600}
        onSend={onSend}
      >
        <div className="flex flex-wrap gap-2">
          {choices.map(({ move, text }) => (
            <PillButton
              key={move}
              type="button"
              tone="light"
              className={button}
              disabled={busy}
              onClick={() => onChoose(move, t(text))}
            >
              {t(text)}
            </PillButton>
          ))}
        </div>
      </SpeakOrType>
    </>
  )
}
