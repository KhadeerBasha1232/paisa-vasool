import {
  RiChat1Line,
  RiFileList3Line,
  RiPhoneLine,
  RiSafe2Line,
  RiUserVoiceLine,
} from "@remixicon/react"

import { FlowChart, type FlowNode } from "@/pages/how-it-works/components/flow-chart"

const steps: FlowNode[] = [
  { icon: RiUserVoiceLine, by: "you", text: "story1" },
  { icon: RiFileList3Line, by: "Sarvam 105B", text: "story2" },
  { icon: RiPhoneLine, by: "you", text: "story3" },
  { icon: RiChat1Line, by: "you", text: "story4" },
  { icon: RiSafe2Line, by: "code", text: "story5" },
]

/** One made-up deposit, from the first worry to the money jar. */
export function RealStory() {
  return (
    <div className="reveal rounded-xl border bg-card p-6 sm:p-8">
      <FlowChart nodes={steps} />
    </div>
  )
}
