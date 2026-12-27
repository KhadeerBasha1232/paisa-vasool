import { ChoiceRow } from "@/components/choice-row"
import { useLanguage } from "@/hooks/use-language"
import { languages, type LanguageCode } from "@/lib/languages"
import { mixedWith } from "@/lib/mixed-languages"

export interface TheirLanguageProps {
  value: LanguageCode | null
  onChange: (language: LanguageCode) => void
}

/** Lets the character answer in another language. Shown only for pairs that work. */
export function TheirLanguage({ value, onChange }: TheirLanguageProps) {
  const { t, language } = useLanguage()
  const other = mixedWith[language]
  if (!other) return null
  const nameOf = (code: LanguageCode) => languages.find((item) => item.code === code)?.name ?? code
  return (
    <div className="flex flex-col gap-2 rounded-xl border bg-card p-4">
      <ChoiceRow
        label={t("theySpeak")}
        options={[language, other].map((code) => ({ value: code, text: nameOf(code) }))}
        value={value ?? language}
        onChange={onChange}
      />
      {value === other && (
        <p role="status" className="text-sm leading-relaxed text-muted-foreground">
          {t("mixedNote", { mine: nameOf(language), theirs: nameOf(other) })}
        </p>
      )}
    </div>
  )
}
