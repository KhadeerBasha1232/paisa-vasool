import { useId, useState, type FormEvent, type ReactNode } from "react"
import { RiArrowRightLine, RiLoader4Line } from "@remixicon/react"

import { PillButton } from "@/components/pill-button"
import { RecordButton } from "@/components/record-button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

export interface SpeakOrTypeProps {
  label: string
  /** For when a heading right above already says it */
  hideLabel?: boolean
  placeholder: string
  submitText: string
  /** Shown while an answer is on its way. Null when nothing is happening. */
  busyText: string | null
  maxLength?: number
  /** Words that were already said somewhere else, such as to Ask Paisa */
  initial?: string
  /** Lets the player continue without words, for example with only a photo */
  allowEmpty?: boolean
  /** For short answers in a conversation: the microphone comes first and sends by itself */
  handsFree?: boolean
  onSend: (words: string | Blob) => void
  /** Extra ways to fill this in, shown between the text and the buttons */
  children?: ReactNode
}

/** A question that can be answered by voice or by typing. */
export function SpeakOrType({
  label,
  hideLabel = false,
  placeholder,
  submitText,
  busyText,
  maxLength = 1500,
  initial = "",
  allowEmpty = false,
  handsFree = false,
  onSend,
  children,
}: SpeakOrTypeProps) {
  const id = useId()
  const [text, setText] = useState(initial)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    onSend(text.trim())
  }

  const microphone = !text && (
    <RecordButton type="button" busyText={busyText} onRecorded={onSend} handsFree={handsFree} />
  )

  return (
    <form onSubmit={submit} className="flex w-full flex-col gap-3">
      {handsFree && microphone}
      <Label htmlFor={id} className={hideLabel ? "sr-only" : "leading-relaxed"}>
        {label}
      </Label>
      <Textarea
        id={id}
        value={text}
        maxLength={maxLength}
        placeholder={placeholder}
        onChange={(event) => setText(event.target.value)}
        className={cn("text-base leading-relaxed", handsFree ? "min-h-16" : "min-h-28")}
      />
      {children}
      <div className="flex flex-wrap gap-3">
        {!handsFree && microphone}
        {(text || allowEmpty) && (
          <PillButton type="submit" disabled={busyText !== null || (!text.trim() && !allowEmpty)}>
            {busyText ? (
              <>
                <RiLoader4Line className="animate-spin" /> {busyText}
              </>
            ) : (
              <>
                {submitText} <RiArrowRightLine />
              </>
            )}
          </PillButton>
        )}
      </div>
    </form>
  )
}
