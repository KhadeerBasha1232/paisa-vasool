import { useId } from "react"

import { Label } from "@/components/ui/label"
import { isLanguage, languages, type LanguageCode } from "@/lib/languages"

export interface LanguageFieldProps {
  label: string
  value: LanguageCode
  onChange: (language: LanguageCode) => void
  /** A language that makes no sense here, such as the player's own */
  except?: LanguageCode
}

/** Chooses the other person's language. The language of the app stays as it is. */
export function LanguageField({ label, value, onChange, except }: LanguageFieldProps) {
  const id = useId()
  return (
    <div className="flex w-full flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <select
        id={id}
        value={value}
        onChange={(event) => isLanguage(event.target.value) && onChange(event.target.value)}
        className="h-11 w-full min-w-0 cursor-pointer rounded-lg border bg-background px-3 font-names text-base outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:max-w-64"
      >
        {languages
          .filter(({ code }) => code !== except)
          .map(({ code, name }) => (
            <option key={code} value={code}>
              {name}
            </option>
          ))}
      </select>
    </div>
  )
}
