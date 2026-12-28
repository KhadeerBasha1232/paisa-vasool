import { useLanguage, type TextKey } from "@/hooks/use-language"

/** What the player decides in each real-life tool */
const choices: { name: TextKey; text: TextKey }[] = [
  { name: "tileBill", text: "chargeBill" },
  { name: "proofTitle", text: "chargeProof" },
  { name: "jarTitle", text: "chargeJar" },
  { name: "roundLiveTitle", text: "chargeLive" },
  { name: "weekTitle", text: "chargeWeek" },
  { name: "timeTitle", text: "chargeReplay" },
  { name: "coachMe", text: "chargeCoach" },
  { name: "tileWrite", text: "chargeMessage" },
  { name: "trapTitle", text: "chargeTrap" },
  { name: "passTitle", text: "chargePass" },
  { name: "evTitle", text: "chargeEvidence" },
  { name: "tilePromises", text: "chargePromise" },
  { name: "tileQuotes", text: "chargeQuotes" },
  { name: "nextTitle", text: "chargeNext" },
  { name: "escTitle", text: "chargeEscape" },
  { name: "immTitle", text: "chargeFamily" },
  { name: "talkTitle", text: "chargeTalk" },
  { name: "handsFree", text: "chargeHands" },
  { name: "bargTitle", text: "chargeBarg" },
  { name: "smallTitle", text: "chargeSmall" },
  { name: "quietTitle", text: "chargeQuiet" },
  { name: "spentTitle", text: "chargeSpent" },
  { name: "repTitle", text: "chargeRepeats" },
  { name: "waitTitle", text: "chargeWait" },
  { name: "chkTitle", text: "chargeChecks" },
]

/** The parts that never happen on their own. */
export function ChargeList() {
  const { t } = useLanguage()
  return (
    <dl className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
      {choices.map(({ name, text }) => (
        <div key={name} className="reveal border-t border-primary/15 pt-4">
          <dt className="text-lg font-semibold">{t(name)}</dt>
          <dd className="mt-1 leading-relaxed text-muted-foreground">{t(text)}</dd>
        </div>
      ))}
    </dl>
  )
}
