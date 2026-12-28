import { useLanguage, type TextKey } from "@/hooks/use-language"

/** Measured on 26 and 28 December 2026. The README says how. */
const numbers: { value: string; text: TextKey }[] = [
  { value: "0.9 s", text: "measure1" },
  { value: "1.3 s", text: "measure2" },
  { value: "36 / 36", text: "measure3" },
  { value: "6 / 6", text: "measure4" },
]

/** Real numbers instead of promises. */
export function Measured() {
  const { t } = useLanguage()
  return (
    <dl className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
      {numbers.map(({ value, text }) => (
        <div key={text} className="reveal flex flex-col-reverse justify-end rounded-xl border bg-card p-4 sm:p-5">
          <dt className="mt-1 leading-snug text-muted-foreground">{t(text)}</dt>
          <dd className="heading text-4xl whitespace-nowrap tabular-nums sm:text-5xl">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
