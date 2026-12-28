import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

export interface CheckResultProps {
  /** The answer in one sentence */
  title: ReactNode
  /** "ask" when something should be asked first, "good" when all is well */
  tone?: "plain" | "good" | "ask"
  children?: ReactNode
}

/** What a small check found. Screen readers hear it when it changes. */
export function CheckResult({ title, tone = "plain", children }: CheckResultProps) {
  return (
    <div
      role="status"
      className={cn(
        "flex w-full flex-col gap-2 rounded-xl border p-4 leading-relaxed",
        tone === "plain" && "bg-secondary/60",
        tone === "good" && "border-gain/40 bg-gain/5",
        tone === "ask" && "border-saffron/40 bg-[#fff6ec]"
      )}
    >
      <p className="text-lg font-semibold break-words">{title}</p>
      {children}
    </div>
  )
}
