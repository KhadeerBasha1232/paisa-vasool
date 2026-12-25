import { useState } from "react"
import type { FormEvent } from "react"
import { RiSendPlaneFill } from "@remixicon/react"

import { PillButton } from "@/components/pill-button"

export interface TextTurnFormProps {
  placeholder: string
  sendLabel: string
  disabled: boolean
  onSend: (text: string) => void
}

export function TextTurnForm({ placeholder, sendLabel, disabled, onSend }: TextTurnFormProps) {
  const [text, setText] = useState("")

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!text.trim() || disabled) return
    onSend(text.trim())
    setText("")
  }

  return (
    <form onSubmit={submit} className="flex w-full items-end gap-2">
      <textarea
        value={text}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing)
            submit(event)
        }}
        rows={2}
        maxLength={400}
        placeholder={placeholder}
        aria-label={placeholder}
        className="min-w-0 flex-1 resize-none rounded-lg border border-input bg-card px-4 py-3 text-base outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      />
      <PillButton
        type="submit"
        disabled={disabled || !text.trim()}
        aria-label={sendLabel}
        className="px-4"
      >
        <RiSendPlaneFill />
      </PillButton>
    </form>
  )
}
