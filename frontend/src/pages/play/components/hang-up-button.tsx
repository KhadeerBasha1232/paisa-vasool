import { useEffect, useRef, useState } from "react"
import { RiPhoneFill } from "@remixicon/react"

import { PillButton } from "@/components/pill-button"
import { useLanguage } from "@/hooks/use-language"

export interface HangUpButtonProps {
  disabled: boolean
  /** Asks first, because a slip of the finger would lose the whole call */
  confirm: boolean
  onHangUp: () => void
}

export function HangUpButton({ disabled, confirm, onHangUp }: HangUpButtonProps) {
  const { t } = useLanguage()
  const [asking, setAsking] = useState(false)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!asking) return
    const onPointerDown = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setAsking(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setAsking(false)
    }
    document.addEventListener("pointerdown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [asking])

  return (
    <div ref={box} className="relative shrink-0">
      <PillButton
        tone="danger"
        className="min-h-10 px-4 text-sm"
        disabled={disabled}
        aria-expanded={confirm ? asking : undefined}
        onClick={() => (confirm ? setAsking(!asking) : onHangUp())}
      >
        <RiPhoneFill className="size-4 rotate-135" /> {t("hangUp")}
      </PillButton>
      {asking && (
        <div
          role="alertdialog"
          aria-label={t("hangUpAsk")}
          className="absolute end-0 top-full z-20 mt-2 w-64 animate-pop rounded-xl border bg-card p-4 text-start shadow-sm"
        >
          <p className="font-semibold">{t("hangUpAsk")}</p>
          <p className="mt-1 text-sm text-muted-foreground">{t("hangUpLose")}</p>
          <div className="mt-3 flex flex-col gap-2">
            <PillButton className="min-h-10 text-sm" autoFocus onClick={() => setAsking(false)}>
              {t("keepTalking")}
            </PillButton>
            <button
              type="button"
              disabled={disabled}
              onClick={onHangUp}
              className="h-9 rounded-full text-sm font-medium text-destructive transition-colors outline-none hover:bg-destructive/10 focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50"
            >
              {t("hangUp")}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
