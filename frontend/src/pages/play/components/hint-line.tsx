import { useLanguage } from "@/hooks/use-language"

export interface HintLineProps {
  hint: string
}

/** The line the player could say next. */
export function HintLine({ hint }: HintLineProps) {
  const { t } = useLanguage()
  return (
    <p
      role="status"
      className="w-full animate-rise-in rounded-lg border border-saffron/40 bg-[#fff6ec] px-4 py-2.5 text-start leading-snug"
    >
      <span className="text-sm font-semibold text-[#b84a00]">{t("tryThis")}: </span>“{hint}”
    </p>
  )
}
