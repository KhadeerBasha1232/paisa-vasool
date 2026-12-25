import { RiErrorWarningLine } from "@remixicon/react"

import { useLanguage } from "@/hooks/use-language"
import { formatExact } from "@/lib/format-rupees"
import type { BillFinding } from "@/types/tools"

type Translate = ReturnType<typeof useLanguage>["t"]

/** What was found, in one sentence. */
export function describeFinding(finding: BillFinding, t: Translate) {
  switch (finding.kind) {
    case "sum":
    case "line":
    case "tax": {
      const values = {
        ...finding,
        expected: formatExact(finding.expected),
        printed: formatExact(finding.printed),
      }
      return t(({ sum: "findSum", line: "findLine", tax: "findTax" } as const)[finding.kind], values)
    }
    case "twice":
      return t("findTwice", { name: finding.name })
    case "service":
      return t("findService", { amount: formatExact(finding.amount) })
  }
}

function whatToSay(finding: BillFinding, t: Translate) {
  switch (finding.kind) {
    case "sum":
      return t("saySum", { expected: formatExact(finding.expected) })
    case "line":
      return t("sayLine", { name: finding.name })
    case "twice":
      return t("sayTwice", { name: finding.name })
    case "service":
      return t("sayService")
    case "tax":
      return t("sayTax", { name: finding.name })
  }
}

/** One thing worth asking about, with a line to say. */
export function FindingCard({ finding }: { finding: BillFinding }) {
  const { t } = useLanguage()
  return (
    <li className="flex gap-3 rounded-xl border bg-card p-4">
      <RiErrorWarningLine className="mt-0.5 size-6 shrink-0 text-saffron" />
      <div className="min-w-0">
        <p className="leading-relaxed break-words">{describeFinding(finding, t)}</p>
        <p className="mt-2 border-s-2 border-gain ps-3 leading-relaxed">
          <span className="block text-sm text-muted-foreground">{t("rightsSay")}</span>“
          {whatToSay(finding, t)}”
        </p>
      </div>
    </li>
  )
}
