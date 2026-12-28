import {
  RiBillLine,
  RiCameraLine,
  RiChatVoiceLine,
  RiCheckDoubleLine,
  RiFileSearchLine,
  RiHandCoinLine,
  RiHeadphoneLine,
  RiLinksLine,
  RiLock2Line,
  RiMessage2Line,
  RiMicLine,
  RiPercentLine,
  RiPhoneLine,
  RiRobot2Line,
  RiSafe2Line,
  RiScales3Line,
  RiSearchEyeLine,
  RiShieldCheckLine,
  RiSpyLine,
  RiTranslate2,
  RiUserVoiceLine,
  RiVolumeUpLine,
  type RemixiconComponentType,
} from "@remixicon/react"

import { useLanguage, type TextKey } from "@/hooks/use-language"
import { FlowChart, type FlowNode } from "@/pages/how-it-works/components/flow-chart"

interface Flow {
  icon: RemixiconComponentType
  title: TextKey
  text: TextKey
  /** What happens to anything the player adds */
  privacy?: TextKey
  nodes: FlowNode[]
}

const flows: Flow[] = [
  {
    icon: RiSpyLine,
    title: "scamFlow",
    text: "extraScamText",
    nodes: [
      { icon: RiMicLine, by: "you", text: "nodeAnswer" },
      { icon: RiHeadphoneLine, by: "Saaras v4", text: "modelSaaras" },
      { icon: RiShieldCheckLine, by: "Prism", text: "nodeShare" },
      { icon: RiScales3Line, by: "code", text: "nodeScore" },
      { icon: RiVolumeUpLine, by: "105B + Bulbul v4", text: "flow7" },
    ],
  },
  {
    icon: RiSearchEyeLine,
    title: "checkTitle",
    text: "checkText",
    privacy: "checkPrivacy",
    nodes: [
      { icon: RiMessage2Line, by: "you", text: "nodeMessage" },
      { icon: RiShieldCheckLine, by: "Prism / Clef", text: "nodeSigns" },
      { icon: RiScales3Line, by: "code", text: "nodeDecide" },
      { icon: RiCheckDoubleLine, by: "you", text: "nodeAdvice" },
    ],
  },
  {
    icon: RiChatVoiceLine,
    title: "writeTitle",
    text: "writeText",
    privacy: "writePrivacy",
    nodes: [
      { icon: RiMicLine, by: "you", text: "stepSpeak" },
      { icon: RiMessage2Line, by: "Dictate", text: "modelDictate" },
      { icon: RiTranslate2, by: "Sarvam Translate", text: "modelTranslate" },
      { icon: RiCheckDoubleLine, by: "code", text: "nodeAmounts" },
    ],
  },
  {
    icon: RiTranslate2,
    title: "talkTitle",
    text: "talkText",
    privacy: "talkPrivacy",
    nodes: [
      { icon: RiHeadphoneLine, by: "Saaras v4", text: "modelSaaras" },
      { icon: RiTranslate2, by: "Sarvam Translate", text: "modelTranslate" },
      { icon: RiCheckDoubleLine, by: "code", text: "nodeAmounts" },
      { icon: RiVolumeUpLine, by: "Bulbul v4", text: "flow7" },
    ],
  },
  {
    icon: RiHandCoinLine,
    title: "bargTitle",
    text: "bargText",
    privacy: "talkPrivacy",
    nodes: [
      { icon: RiHeadphoneLine, by: "Saaras v4", text: "modelSaaras" },
      { icon: RiCheckDoubleLine, by: "code", text: "hoodRules" },
      { icon: RiMessage2Line, by: "105B", text: "hoodChat" },
      { icon: RiVolumeUpLine, by: "Bulbul v4", text: "flow7" },
    ],
  },
  {
    icon: RiFileSearchLine,
    title: "smallTitle",
    text: "smallText",
    privacy: "smallPrivacy",
    nodes: [
      { icon: RiCameraLine, by: "Document AI", text: "smallNodeRead" },
      { icon: RiMessage2Line, by: "105B", text: "smallNodeFind" },
      { icon: RiCheckDoubleLine, by: "code", text: "smallNodeCheck" },
      { icon: RiScales3Line, by: "you", text: "smallNodeAsk" },
    ],
  },
  {
    icon: RiBillLine,
    title: "billTitle",
    text: "billText",
    privacy: "billPrivacy",
    nodes: [
      { icon: RiCameraLine, by: "you", text: "nodePhoto" },
      { icon: RiFileSearchLine, by: "Document AI", text: "modelDocument" },
      { icon: RiCheckDoubleLine, by: "code", text: "nodeTotal" },
      { icon: RiPhoneLine, by: "you", text: "nodeRehearse" },
    ],
  },
  {
    icon: RiSafe2Line,
    title: "proofTitle",
    text: "proofText",
    nodes: [
      { icon: RiCameraLine, by: "you", text: "nodePhoto" },
      { icon: RiFileSearchLine, by: "Document AI", text: "modelDocument" },
      { icon: RiCheckDoubleLine, by: "code", text: "nodeCompare" },
      { icon: RiSafe2Line, by: "you", text: "proofJar" },
    ],
  },
  {
    icon: RiPercentLine,
    title: "emiTitle",
    text: "emiText",
    privacy: "emiPrivacy",
    nodes: [
      { icon: RiHeadphoneLine, by: "Saaras v4", text: "modelSaaras" },
      { icon: RiMessage2Line, by: "105B", text: "emiNodeRead" },
      { icon: RiScales3Line, by: "code", text: "emiNodeCost" },
      { icon: RiPhoneLine, by: "you", text: "nodeRehearse" },
    ],
  },
  {
    icon: RiUserVoiceLine,
    title: "ownVoiceTitle",
    text: "ownVoiceText",
    privacy: "ownVoicePrivacy",
    nodes: [
      { icon: RiMicLine, by: "you", text: "nodeRead" },
      { icon: RiHeadphoneLine, by: "Saaras v4", text: "modelSaaras" },
      { icon: RiCheckDoubleLine, by: "code", text: "nodeWords" },
      { icon: RiUserVoiceLine, by: "Voice Cloning", text: "modelCloning" },
    ],
  },
  {
    icon: RiPhoneLine,
    title: "liveTitle",
    text: "liveText",
    privacy: "livePrivacy",
    nodes: [
      { icon: RiLock2Line, by: "code", text: "nodeLink" },
      { icon: RiRobot2Line, by: "Voice Agents", text: "modelVoiceAgents" },
      { icon: RiShieldCheckLine, by: "Prism", text: "nodeSigns" },
      { icon: RiScales3Line, by: "code", text: "nodeScore" },
    ],
  },
  {
    icon: RiSearchEyeLine,
    title: "researchTitle",
    text: "researchText",
    nodes: [
      { icon: RiLock2Line, by: "code", text: "nodeKind" },
      { icon: RiRobot2Line, by: "Managed Agents", text: "modelManaged" },
      { icon: RiLinksLine, by: "code", text: "nodeSources" },
      { icon: RiCheckDoubleLine, by: "you", text: "nodeOpen" },
    ],
  },
]

/** One flowchart for each job Sarvam's models do outside a normal turn. */
export function IntegrationFlows() {
  const { t } = useLanguage()
  return (
    <div className="flex flex-col gap-4">
      {flows.map(({ icon: Icon, title, text, privacy, nodes }) => (
        <article key={title} className="reveal overflow-hidden rounded-xl border bg-card">
          <header className="flex gap-4 p-5 sm:p-6">
            <Icon className="size-8 shrink-0 text-saffron" />
            <div className="min-w-0">
              <h3 className="heading text-2xl leading-tight">{t(title)}</h3>
              <p className="mt-1.5 leading-relaxed text-muted-foreground">{t(text)}</p>
            </div>
          </header>
          <div className="border-t bg-secondary/40 p-5 sm:p-6 lg:py-8">
            <FlowChart nodes={nodes} />
          </div>
          {privacy && (
            <p className="flex gap-2.5 border-t px-5 py-3.5 text-sm leading-relaxed text-muted-foreground sm:px-6">
              <RiLock2Line className="mt-0.5 size-4.5 shrink-0" />
              <span className="min-w-0">{t(privacy)}</span>
            </p>
          )}
        </article>
      ))}
    </div>
  )
}
