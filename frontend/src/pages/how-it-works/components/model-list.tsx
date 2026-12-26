import {
  RiChatQuoteLine,
  RiFileSearchLine,
  RiFlashlightLine,
  RiHeadphoneLine,
  RiImageLine,
  RiMicLine,
  RiPhoneLine,
  RiRobot2Line,
  RiSearchEyeLine,
  RiShieldCheckLine,
  RiTranslate2,
  RiUserVoiceLine,
  RiVolumeUpLine,
  type RemixiconComponentType,
} from "@remixicon/react"

import { useLanguage, type TextKey } from "@/hooks/use-language"

const models: { icon: RemixiconComponentType; name: string; text: TextKey; fails: TextKey }[] = [
  { icon: RiHeadphoneLine, name: "Saaras v4", text: "modelSaaras", fails: "failSaaras" },
  { icon: RiChatQuoteLine, name: "Sarvam 105B", text: "model105b", fails: "fail105b" },
  { icon: RiVolumeUpLine, name: "Bulbul v4 Pro", text: "modelPro", fails: "failPro" },
  { icon: RiFlashlightLine, name: "Bulbul v4 Flash", text: "modelFlash", fails: "failFlash" },
  { icon: RiShieldCheckLine, name: "Sarvam Prism", text: "modelPrism", fails: "failPrism" },
  { icon: RiImageLine, name: "Token Factory (Clef)", text: "modelClef", fails: "failTry" },
  { icon: RiMicLine, name: "Dictate", text: "modelDictate", fails: "failTry" },
  { icon: RiTranslate2, name: "Sarvam Translate", text: "modelTranslate", fails: "failTry" },
  { icon: RiSearchEyeLine, name: "EmbeddingGemma 2", text: "modelEmbed", fails: "failEmbed" },
  { icon: RiFileSearchLine, name: "Document AI", text: "modelDocument", fails: "failDocument" },
  { icon: RiUserVoiceLine, name: "Voice Cloning", text: "modelCloning", fails: "failTry" },
  { icon: RiPhoneLine, name: "Voice Agents", text: "modelVoiceAgents", fails: "failLive" },
  { icon: RiRobot2Line, name: "Managed Agents", text: "modelManaged", fails: "failResearch" },
]

/** Every Sarvam product the app uses, and its job here. */
export function ModelList() {
  const { t } = useLanguage()
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {models.map(({ icon: Icon, name, text, fails }) => (
        <li
          key={name}
          className="group reveal flex min-w-0 gap-4 rounded-xl border bg-card p-5 transition-colors hover:border-primary/25"
        >
          <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-saffron/10 text-[#b84a00]">
            <Icon className="size-6 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-12" />
          </span>
          <div className="min-w-0">
            <h3 className="text-lg font-semibold">{name}</h3>
            <p className="mt-0.5 leading-relaxed text-muted-foreground">{t(text)}</p>
            <p className="mt-1.5 text-sm leading-relaxed">
              <span className="font-medium">{t("modelFails")}:</span> {t(fails)}
            </p>
          </div>
        </li>
      ))}
    </ul>
  )
}
