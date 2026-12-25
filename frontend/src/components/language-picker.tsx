import { useLanguage } from "@/hooks/use-language"
import { isPlayable, languages } from "@/lib/languages"
import { cn } from "@/lib/utils"

export function LanguagePicker() {
  const { language, setLanguage, t } = useLanguage()
  return (
    // One row that reaches the screen edges on phones and scrolls sideways when it doesn't fit
    <ul
      className="-mx-5 flex max-w-[calc(100%+2.5rem)] [scrollbar-width:none] gap-1.5 overflow-x-auto mask-x-from-[calc(100%-1.25rem)] px-5 py-1 sm:gap-2 [&::-webkit-scrollbar]:hidden"
      aria-label={t("chooseLanguage")}
    >
      {languages.map(({ code, name, english, playable }) => (
        <li key={code} className="shrink-0">
          <button
            type="button"
            lang={code}
            title={playable ? english : `${english}: ${t("soon")}`}
            disabled={!playable}
            aria-pressed={language === code}
            onClick={() => isPlayable(code) && setLanguage(code)}
            className={cn(
              "rounded-full border bg-card px-3.5 py-2 whitespace-nowrap transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:px-4",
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
