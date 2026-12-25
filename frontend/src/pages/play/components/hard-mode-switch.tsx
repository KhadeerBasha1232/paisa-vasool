import { RiFireLine, RiLockLine } from "@remixicon/react"

import { useLanguage } from "@/hooks/use-language"
import { cn } from "@/lib/utils"

export interface HardModeSwitchProps {
  on: boolean
  /** Three stars on the level open it */
  open: boolean
  onChange: (on: boolean) => void
}

export function HardModeSwitch({ on, open, onChange }: HardModeSwitchProps) {
  const { t } = useLanguage()
  const Icon = open ? RiFireLine : RiLockLine
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      disabled={!open}
      onClick={() => onChange(!on)}
      className={cn(
        "flex items-center gap-3 rounded-lg border bg-card p-4 text-start transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 enabled:hover:border-primary/25",
        on && "border-[#e0431b]/50 bg-[#fff3ee]"
      )}
    >
      <Icon className={cn("size-5 shrink-0", open ? "text-[#e0431b]" : "text-muted-foreground")} />
      <span className="min-w-0 flex-1">
        <span className="block font-medium">{t("hardMode")}</span>
        <span className="block text-sm leading-snug text-muted-foreground">
          {t(open ? "hardText" : "hardLocked")}
        </span>
      </span>
      {open && (
        <span
          className={cn(
            "h-6 w-11 shrink-0 rounded-full p-0.5 transition-colors",
            on ? "bg-[#e0431b]" : "bg-input"
          )}
          aria-hidden="true"
        >
          <span
            className={cn(
              "block size-5 rounded-full bg-white shadow-sm transition-transform",
              on && "translate-x-5"
            )}
          />
        </span>
      )}
    </button>
  )
}
