import { ChoiceRow } from "@/components/choice-row"
import { useLanguage } from "@/hooks/use-language"

export type YesNo = "yes" | "no" | "unsure"

export interface YesNoRowProps {
  label: string
  value: YesNo | null
  onChange: (value: YesNo) => void
}

/** A question where "not sure" is a real answer. */
export function YesNoRow({ label, value, onChange }: YesNoRowProps) {
  const { t } = useLanguage()
  return (
    <ChoiceRow
      label={label}
      options={[
        { value: "yes", text: t("yes") },
        { value: "no", text: t("no") },
        { value: "unsure", text: t("notSure") },
      ]}
      value={value}
      onChange={onChange}
    />
  )
}
