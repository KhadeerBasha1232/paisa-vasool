import { useLanguage } from "@/hooks/use-language"
import { isPlayable, languages } from "@/lib/languages"
import { cn } from "@/lib/utils"

export function LanguagePicker() {
  const { language, setLanguage, t } = useLanguage()
  return (
    <ul className="flex flex-wrap justify-center gap-2" aria-label={t("chooseLanguage")}>
      {languages.map(({ code, name, english, playable }) => (
        <li key={code}>
          <button
            type="button"
            lang={code}
            title={playable ? english : `${english}: ${t("soon")}`}
            disabled={!playable}
            aria-pressed={language === code}
            onClick={() => isPlayable(code) && setLanguage(code)}
            className={cn(
              "rounded-full border bg-card px-4 py-2 transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              playable
                ? "hover:border-primary/40"
                : "border-dashed bg-transparent text-muted-foreground",
              language === code && "border-primary bg-primary text-primary-foreground"
            )}
          >
            {name}
          </button>
        </li>
      ))}
    </ul>
  )
}
